"use client"

import React, { useState } from "react"
import type { ContentBlock } from "@/lib/noteSchema"
import { ParagraphBlock } from "./blocks/ParagraphBlock"
import { SectionHeadingBlock } from "./blocks/SectionHeadingBlock"
import { DefinitionBlock } from "./blocks/DefinitionBlock"
import { FactGridBlock } from "./blocks/FactGridBlock"
import { DiagramBlock } from "./blocks/DiagramBlock"
import { ExampleBlock } from "./blocks/ExampleBlock"
import { ExamTipBlock } from "./blocks/ExamTipBlock"
import { SummaryBlock } from "./blocks/SummaryBlock"
import { CalculationBlock } from "./blocks/CalculationBlock"

interface Props {
  block: ContentBlock
  index: number
  activeBoard?: string
}

export function BlockRenderer({ block, index, activeBoard }: Props) {
  switch (block.type) {
    case "paragraph":
      return <ParagraphBlock data={block.data} />
    case "section_heading":
      return <SectionHeadingBlock data={block.data} />
    case "definition":
      return <DefinitionBlock data={block.data} />
    case "fact_grid":
      return <FactGridBlock data={block.data} />
    case "diagram":
      return <DiagramBlock data={block.data} />
    case "image":
      return null // handled separately if needed
    case "example":
      return <ExampleBlock data={block.data} />
    case "exam_tip":
      // Filter by active board if set
      if (activeBoard && block.data.board !== activeBoard) return null
      return <ExamTipBlock data={block.data} />
    case "summary":
      return <SummaryBlock data={block.data} />
    case "calculation":
      return <CalculationBlock data={block.data} />
    default:
      return null
  }
}
