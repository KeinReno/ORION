"use client";
import { useEffect, useMemo, useState } from "react";
import { ThemeProvider, MotionLevelProvider, Button, Workbench, type IDockviewPanelProps, type DockviewReadyEvent } from "@orion/ui";
import { Handle, Position, type Edge, type Node, type NodeProps } from "@xyflow/react";
import { GraphScalePoc } from "../graph-poc";
import { ShellFrame } from "../shell-poc";
import type { MotionLevel } from "@orion/ui";
import { TokenSurface } from "../tokens-poc";
import { ControlsPoc } from "../components-poc";
import { InspectorMotionPoc } from "../motion-poc";
function GraphNode({data}:NodeProps){return <div className="poc-node"><Handle type="target" position={Position.Left}/>{String(data.label)}<Handle type="source" position={Position.Right}/></div>}
const nodeTypes={poc:GraphNode};
function Panel({api}:IDockviewPanelProps){return <div className="poc-panel" data-testid="dock-panel">Dockview panel · {api.title}</div>}
const components={panel:Panel};
export default function Page(){
 const [count,setCount]=useState(50); const [open,setOpen]=useState(true); const [ready,setReady]=useState(false); const [rf,setRf]=useState<any>(null); const [motionLevel,setMotionLevel]=useState<MotionLevel>("calm"); useEffect(()=>{if(rf) rf.fitView({duration:0,padding:0.2});},[count,rf]);
 const {nodes,edges}=useMemo(()=>{const ns:Node[]=Array.from({length:count},(_,i)=>({id:`n${i}`,type:"poc",position:{x:(i%20)*180,y:Math.floor(i/20)*90},data:{label:`Node ${i+1}`}})); const es:Edge[]=Array.from({length:Math.max(0,count-1)},(_,i)=>({id:`e${i}`,source:`n${i}`,target:`n${i+1}`})); return {nodes:ns,edges:es};},[count]);
 const onReady=(e:DockviewReadyEvent)=>{e.api.addPanel({id:"p1",component:"panel",title:"Panel A"});e.api.addPanel({id:"p2",component:"panel",title:"Panel B",position:{referencePanel:"p1",direction:"right"}});setReady(true)};
 const shell=<ShellFrame navigation={<nav className="poc-nav" aria-label="PoC navigation"><b>ORION</b><p><span>Workbench</span></p><p><span>Architecture</span></p></nav>} toolbar={<header className="poc-toolbar"><strong>Engineering validation harness</strong><span data-testid="ready">{ready?"Dockview ready":"Starting Dockview"}</span></header>} workbench={<div className="poc-stage"><section className="poc-graph" aria-label="React Flow graph"><GraphScalePoc nodes={nodes} edges={edges} nodeTypes={nodeTypes} onInit={setRf}/></section><InspectorMotionPoc open={open}><aside className="poc-inspector" aria-label="Inspector"><h2>Inspector</h2><p>Animated side panel</p><Button type="button" variant="outline" onClick={()=>setOpen(false)}>Close inspector</Button></aside></InspectorMotionPoc></div>} context={null}/>;
 return <ThemeProvider flag="kaiden-theme-v1" theme="kaiden-precision" className="min-h-screen" data-testid="theme-root"><MotionLevelProvider level={motionLevel}><div className="poc-shell-wrap"><div style={{padding:"12px 18px",borderBottom:"1px solid rgb(var(--kaiden-border-default))",display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}><label>Nodes <select aria-label="Graph node count" value={count} onChange={e=>setCount(Number(e.target.value))}>{[1,50,200,500].map(n=><option key={n} value={n}>{n}</option>)}</select></label><Button type="button" variant="outline" onClick={()=>setOpen(v=>!v)}>Toggle inspector</Button><Button type="button" variant="outline" onClick={()=>setMotionLevel(v=>v==="off"?"calm":"off")}>Toggle app motion setting</Button><output data-testid="app-motion-level">{motionLevel}</output><span data-testid="graph-count">{nodes.length} nodes / {edges.length} edges</span></div><TokenSurface><span data-testid="token-probe">Semantic surface token</span></TokenSurface><div style={{height:210,padding:10}}><ControlsPoc/></div>{shell}<section style={{height:200,padding:12}}><h2>Real shared Dockview wrapper</h2><div style={{height:150}}><Workbench components={components} onReady={onReady} onRequestClose={()=>{}}/></div></section><output hidden data-testid="fixture-count">{count}</output></div></MotionLevelProvider></ThemeProvider>;
}




