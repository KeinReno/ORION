"use client";
import { Background, Controls, ReactFlow, type Edge, type Node, type NodeTypes, type OnInit } from "@xyflow/react";

export function GraphScalePoc({ nodes, edges, nodeTypes, onInit }: { nodes: Node[]; edges: Edge[]; nodeTypes?: NodeTypes; onInit?: OnInit }) {
  return <div className="h-[560px] w-full" data-poc="graph">
    <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onInit={onInit} fitView onlyRenderVisibleElements><Background /><Controls /></ReactFlow>
  </div>;
}
