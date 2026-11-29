use std::ffi::c_void;
use std::io;
use std::os::windows::ffi::OsStrExt;
use std::path::Path;
use std::ptr::{null_mut, NonNull};

const SE_FILE_OBJECT: u32 = 1;
const OWNER_SECURITY_INFORMATION: u32 = 1;
const DACL_SECURITY_INFORMATION: u32 = 4;
const SDDL_REVISION_1: u32 = 1;
const ERROR_ALREADY_EXISTS: i32 = 183;

#[repr(C)]
struct SecurityAttributes {
    length: u32,
    security_descriptor: *mut c_void,
    inherit_handle: i32,
}

#[link(name = "Advapi32")]
unsafe extern "system" {
    fn GetNamedSecurityInfoW(
        name: *const u16,
        object_type: u32,
        information: u32,
        owner: *mut *mut c_void,
        group: *mut *mut c_void,
        dacl: *mut *mut c_void,
        sacl: *mut *mut c_void,
        descriptor: *mut *mut c_void,
    ) -> u32;
    fn ConvertSidToStringSidW(sid: *const c_void, string_sid: *mut *mut u16) -> i32;
    fn ConvertSecurityDescriptorToStringSecurityDescriptorW(
        descriptor: *const c_void,
        revision: u32,
        information: u32,
        sddl: *mut *mut u16,
        length: *mut u32,
    ) -> i32;
    fn ConvertStringSecurityDescriptorToSecurityDescriptorW(
        descriptor: *const u16,
        revision: u32,
        security_descriptor: *mut *mut c_void,
        size: *mut u32,
    ) -> i32;
    fn GetSecurityDescriptorDacl(
        security_descriptor: *const c_void,
        dacl_present: *mut i32,
        dacl: *mut *mut c_void,
        dacl_defaulted: *mut i32,
    ) -> i32;
    fn GetAce(acl: *mut c_void, ace_index: u32, ace: *mut *mut c_void) -> i32;
}

#[link(name = "Kernel32")]
unsafe extern "system" {
    fn LocalFree(handle: *mut c_void) -> *mut c_void;
    fn CreateDirectoryW(path: *const u16, attributes: *const SecurityAttributes) -> i32;
    fn GetLastError() -> u32;
}

struct LocalBuffer<T>(NonNull<T>);

impl<T> Drop for LocalBuffer<T> {
    fn drop(&mut self) {
        // SAFETY: this wrapper owns an allocation returned by the Win32 calls below.
        unsafe { LocalFree(self.0.as_ptr().cast()) };
    }
}

/// Create a directory with a protected private DACL in the creation call.
/// The parent directory's inheritable grants are never temporarily applied.
pub(super) fn create_private_dir(path: &Path, sid: &str) -> io::Result<bool> {
    if !valid_sid(sid) {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "invalid user SID",
        ));
    }

    let sddl = format!("O:{sid}D:P(A;OICI;FA;;;{sid})(A;OICI;FA;;;SY)(A;OICI;FA;;;BA)");
    let mut sddl_wide: Vec<u16> = sddl.encode_utf16().collect();
    sddl_wide.push(0);
    let mut descriptor = null_mut();
    let mut descriptor_size = 0;
    // SAFETY: sddl_wide is NUL-terminated and both outputs are writable.
    if unsafe {
        ConvertStringSecurityDescriptorToSecurityDescriptorW(
            sddl_wide.as_ptr(),
            SDDL_REVISION_1,
            &mut descriptor,
            &mut descriptor_size,
        )
    } == 0
    {
        return Err(io::Error::last_os_error());
    }
    let descriptor = LocalBuffer(
        NonNull::new(descriptor).ok_or_else(|| io::Error::other("Missing security descriptor"))?,
    );

    let mut path_wide: Vec<u16> = path.as_os_str().encode_wide().collect();
    if path_wide.contains(&0) {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "ACL path contains NUL",
        ));
    }
    path_wide.push(0);
    let attributes = SecurityAttributes {
        length: std::mem::size_of::<SecurityAttributes>() as u32,
        security_descriptor: descriptor.0.as_ptr(),
        inherit_handle: 0,
    };
    // SAFETY: path and the security descriptor remain alive for the call.
    if unsafe { CreateDirectoryW(path_wide.as_ptr(), &attributes) } != 0 {
        return Ok(true);
    }
    let error = io::Error::from_raw_os_error(unsafe { GetLastError() } as i32);
    if error.raw_os_error() == Some(ERROR_ALREADY_EXISTS) {
        Ok(false)
    } else {
        Err(error)
    }
}

fn valid_sid(sid: &str) -> bool {
    sid.starts_with("S-")
        && sid.len() <= 184
        && sid[2..]
            .bytes()
            .all(|byte| byte.is_ascii_digit() || byte == b'-')
        && sid[2..].contains('-')
}

fn read_security(path: &Path) -> io::Result<(String, String)> {
    let mut name: Vec<u16> = path.as_os_str().encode_wide().collect();
    if name.contains(&0) {
        return Err(io::Error::new(
            io::ErrorKind::InvalidInput,
            "ACL path contains NUL",
        ));
    }
    name.push(0);
    let mut descriptor = null_mut();
    let mut owner = null_mut();
    // SAFETY: name is NUL-terminated and descriptor is an initialized out pointer.
    let status = unsafe {
        GetNamedSecurityInfoW(
            name.as_ptr(),
            SE_FILE_OBJECT,
            OWNER_SECURITY_INFORMATION | DACL_SECURITY_INFORMATION,
            &mut owner,
            null_mut(),
            null_mut(),
            null_mut(),
            &mut descriptor,
        )
    };
    if status != 0 {
        return Err(io::Error::from_raw_os_error(status as i32));
    }
    let descriptor = LocalBuffer(
        NonNull::new(descriptor).ok_or_else(|| io::Error::other("Missing security descriptor"))?,
    );
    if owner.is_null() {
        return Err(io::Error::other("Missing security owner"));
    }
    let mut owner_text = null_mut();
    // SAFETY: owner is a valid SID owned by descriptor; output is writable.
    if unsafe { ConvertSidToStringSidW(owner.cast(), &mut owner_text) } == 0 {
        return Err(io::Error::last_os_error());
    }
    let owner_text = LocalBuffer(
        NonNull::new(owner_text).ok_or_else(|| io::Error::other("Missing owner SID text"))?,
    );
    let mut owner_len = 0;
    // SAFETY: LocalAlloc returns a NUL-terminated UTF-16 string.
    while unsafe { *owner_text.0.as_ptr().add(owner_len) } != 0 {
        owner_len += 1;
    }
    // SAFETY: the slice is bounded by the terminator found above.
    let owner_sid =
        String::from_utf16(unsafe { std::slice::from_raw_parts(owner_text.0.as_ptr(), owner_len) })
            .map_err(|error| io::Error::new(io::ErrorKind::InvalidData, error))?;
    let mut sddl = null_mut();
    let mut length = 0;
    // SAFETY: descriptor remains alive and both outputs are writable.
    let result = unsafe {
        ConvertSecurityDescriptorToStringSecurityDescriptorW(
            descriptor.0.as_ptr(),
            SDDL_REVISION_1,
            DACL_SECURITY_INFORMATION,
            &mut sddl,
            &mut length,
        )
    };
    if result == 0 {
        return Err(io::Error::last_os_error());
    }
    let sddl =
        LocalBuffer(NonNull::new(sddl).ok_or_else(|| io::Error::other("Missing DACL text"))?);
    // SAFETY: Windows returned length UTF-16 units owned by sddl.
    let text = unsafe { std::slice::from_raw_parts(sddl.0.as_ptr(), length as usize) };
    let dacl = String::from_utf16(text.strip_suffix(&[0]).unwrap_or(text))
        .map_err(|error| io::Error::new(io::ErrorKind::InvalidData, error))?;
    Ok((owner_sid, dacl))
}

pub(super) fn verify_existing_acl(path: &Path, sid: &str) -> Result<(), String> {
    let (owner, sddl) = read_security(path).map_err(|error| {
        format!(
            "Не удалось прочитать ACL каталога {}: {error}",
            path.display()
        )
    })?;
    if !owner_allowed(&owner, sid) {
        return Err(
            "SID владельца каталога данных не является доверенным; отказ без изменения ACL.".into(),
        );
    }
    verify_acl_policy(&sddl, sid)
}

fn owner_allowed(owner: &str, sid: &str) -> bool {
    owner.eq_ignore_ascii_case(sid)
        || matches!(
            owner.to_ascii_uppercase().as_str(),
            "S-1-5-18" | "S-1-5-32-544"
        )
}

/// Resolve the SDDL alias used for the machine's local Administrator SID.
/// SDDL conversion may abbreviate that trustee as `LA`, while `whoami` returns
/// its numeric SID. Resolve the alias through Windows instead of trusting the
/// abbreviation as an additional principal.
fn local_administrator_sid() -> Result<String, String> {
    let descriptor_text: Vec<u16> = "D:(A;;FA;;;LA)\0".encode_utf16().collect();
    let mut descriptor = null_mut();
    let mut descriptor_size = 0;
    // SAFETY: descriptor_text is NUL-terminated and outputs are writable.
    if unsafe {
        ConvertStringSecurityDescriptorToSecurityDescriptorW(
            descriptor_text.as_ptr(),
            SDDL_REVISION_1,
            &mut descriptor,
            &mut descriptor_size,
        )
    } == 0
    {
        return Err(io::Error::last_os_error().to_string());
    }
    let descriptor = LocalBuffer(
        NonNull::new(descriptor).ok_or_else(|| "Missing security descriptor".to_owned())?,
    );

    let mut present = 0;
    let mut dacl = null_mut();
    let mut defaulted = 0;
    // SAFETY: descriptor is valid and both output parameters are writable.
    if unsafe {
        GetSecurityDescriptorDacl(
            descriptor.0.as_ptr(),
            &mut present,
            &mut dacl,
            &mut defaulted,
        )
    } == 0
    {
        return Err(io::Error::last_os_error().to_string());
    }
    if present == 0 || dacl.is_null() {
        return Err("SDDL local Administrator descriptor has no DACL".into());
    }

    let mut ace = null_mut();
    // SAFETY: the descriptor above contains exactly one generated allow ACE.
    if unsafe { GetAce(dacl, 0, &mut ace) } == 0 || ace.is_null() {
        return Err(io::Error::last_os_error().to_string());
    }
    // The generated ACCESS_ALLOWED_ACE stores its SID after ACE_HEADER + mask.
    // SAFETY: GetAce returned the sole standard ACCESS_ALLOWED_ACE above.
    let sid = unsafe { ace.cast::<u8>().add(8).cast::<c_void>() };
    let mut sid_text = null_mut();
    // SAFETY: sid points into the live descriptor; output is writable.
    if unsafe { ConvertSidToStringSidW(sid, &mut sid_text) } == 0 {
        return Err(io::Error::last_os_error().to_string());
    }
    let sid_text = LocalBuffer(
        NonNull::new(sid_text).ok_or_else(|| "Missing local Administrator SID".to_owned())?,
    );
    let mut length = 0;
    // SAFETY: LocalAlloc returns a NUL-terminated UTF-16 string.
    while unsafe { *sid_text.0.as_ptr().add(length) } != 0 {
        length += 1;
    }
    // SAFETY: the slice is bounded by the terminator found above.
    String::from_utf16(unsafe { std::slice::from_raw_parts(sid_text.0.as_ptr(), length) })
        .map_err(|error| error.to_string())
}

fn verify_acl_policy(sddl: &str, sid: &str) -> Result<(), String> {
    let sddl = sddl.to_ascii_uppercase();
    let entries: Vec<&str> = sddl
        .split('(')
        .skip(1)
        .filter_map(|ace| ace.split(')').next())
        .collect();
    let user = sid.to_ascii_uppercase();
    let local_admin = if entries
        .iter()
        .any(|ace| ace.split(';').nth(5).is_some_and(|trustee| trustee == "LA"))
    {
        local_administrator_sid()
            .ok()
            .map(|sid| sid.to_ascii_uppercase())
    } else {
        None
    };
    let is_user = |trustee: &str| {
        trustee == user || (trustee == "LA" && local_admin.as_deref() == Some(user.as_str()))
    };
    for ace in &entries {
        let fields: Vec<&str> = ace.split(';').collect();
        if fields.len() < 6 || !fields[1].len().is_multiple_of(2) {
            return Err("Некорректная запись ACL каталога".into());
        }
        if matches!(fields[0], "A" | "OA" | "XA" | "ZA")
            && !is_user(fields[5])
            && !matches!(fields[5], "SY" | "BA" | "S-1-5-18" | "S-1-5-32-544")
        {
            return Err(
                "Существующий каталог имеет разрешение для общей группы; отказ без изменения ACL."
                    .into(),
            );
        }
    }
    let user_denied = entries.iter().any(|ace| {
        let fields: Vec<&str> = ace.split(';').collect();
        fields.len() >= 6
            && matches!(fields[0], "D" | "OD" | "XD")
            && (is_user(fields[5])
                || matches!(
                    fields[5],
                    "WD" | "AU" | "BU" | "S-1-1-0" | "S-1-5-11" | "S-1-5-32-545"
                ))
            && !fields[1]
                .as_bytes()
                .as_chunks::<2>()
                .0
                .iter()
                .any(|flag| flag == b"IO")
            && !matches!(fields[2], "" | "0X0")
    });
    if user_denied {
        return Err("ACL каталога запрещает доступ текущему пользователю".into());
    }
    let has_full_user_access = entries.iter().any(|ace| {
        let fields: Vec<&str> = ace.split(';').collect();
        fields.len() >= 6
            && fields[0] == "A"
            && is_user(fields[5])
            && !fields[1]
                .as_bytes()
                .as_chunks::<2>()
                .0
                .iter()
                .any(|flag| flag == b"IO")
            && (fields[2] == "FA" || fields[2] == "0X1F01FF")
    });
    if !has_full_user_access {
        return Err("Не подтверждён полный доступ текущего пользователя к существующему каталогу; отказ без изменения ACL.".into());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_grants_to_unexpected_principals() {
        let sid = "S-1-5-21-1-2-3-1001";
        for principal in ["WD", "AN", "CG", "LA", "S-1-5-21-1-2-3-1002"] {
            assert!(
                verify_acl_policy(&format!("D:P(A;;FA;;;{sid})(A;;FR;;;{principal})"), sid)
                    .is_err()
            );
        }
        assert!(
            verify_acl_policy(&format!("D:P(A;;FA;;;{sid})(A;;FA;;;SY)(A;;FA;;;BA)"), sid).is_ok()
        );
    }

    #[test]
    fn accepts_only_user_system_or_administrators_as_owner() {
        let sid = "S-1-5-21-1-2-3-1001";
        assert!(owner_allowed(sid, sid));
        assert!(owner_allowed("S-1-5-18", sid));
        assert!(owner_allowed("S-1-5-32-544", sid));
        assert!(!owner_allowed("S-1-5-21-1-2-3-1002", sid));
    }

    #[test]
    fn sddl_local_administrator_alias_matches_only_its_resolved_sid() {
        let local_admin = local_administrator_sid().expect("resolve SDDL LA alias");
        assert!(verify_acl_policy("D:P(A;;FA;;;LA)", &local_admin).is_ok());
        assert!(verify_acl_policy("D:P(A;;FA;;;LA)", "S-1-5-21-1-2-3-1001").is_err());
        assert!(verify_acl_policy("D:P(A;;FA;;;LA)(D;;WD;;;LA)", &local_admin).is_err());
    }

    #[test]
    fn acl_policy_rejects_direct_deny_and_inherit_only_user_grant() {
        let sid = "S-1-5-21-1-2-3-1001";
        assert!(verify_acl_policy(&format!("D:P(D;;WD;;;{sid})(A;;FA;;;{sid})"), sid).is_err());
        assert!(verify_acl_policy(&format!("D:P(A;OIIO;FA;;;{sid})"), sid).is_err());
        assert!(verify_acl_policy(&format!("D:P(A;OICI;FA;;;{sid})"), sid).is_ok());
        for principal in ["WD", "AU", "BU"] {
            assert!(
                verify_acl_policy(&format!("D:P(D;;WD;;;{principal})(A;;FA;;;{sid})"), sid)
                    .is_err()
            );
            assert!(verify_acl_policy(
                &format!("D:P(D;OIIO;WD;;;{principal})(A;;FA;;;{sid})"),
                sid
            )
            .is_ok());
        }
    }
}
