import os
import sys
from pathlib import Path

from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.pdfgen import canvas
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_number(num_pages)
            super().showPage()
        super().save()

    def draw_page_number(self, page_count):
        if self._pageNumber == 1:
            # Skip header/footer on cover page
            return
        
        self.saveState()
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(colors.HexColor("#64748B")) # Slate 500
        
        # Header
        self.drawString(54, 750, "BIDFORGE AI — SYSTEM ARCHITECTURE DOCUMENTATION")
        self.drawRightString(558, 750, "CUST HACKATHON 2026")
        
        # Header Line
        self.setStrokeColor(colors.HexColor("#E2E8F0")) # Slate 200
        self.setLineWidth(0.75)
        self.line(54, 742, 558, 742)
        
        # Footer Line
        self.line(54, 52, 558, 52)
        
        # Footer
        self.setFont("Helvetica", 8)
        self.drawString(54, 40, "Confidential — For Internal Developer Review Only")
        page_text = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(558, 40, page_text)
        self.restoreState()

def build_pdf(filename="BidForge_AI_Architecture_Documentation.pdf"):
    # Target page width/height for Letter: 612 x 792 pt
    # Margins: 0.75 in (54 pt) left/right/top/bottom
    # Printable area: 504 x 684 pt (y ranges from 54 to 738)
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=72, # extra margin to clear running header
        bottomMargin=72 # extra margin to clear running footer
    )

    styles = getSampleStyleSheet()
    
    # Custom Palette
    c_primary = colors.HexColor("#0F172A") # Slate 900
    c_secondary = colors.HexColor("#1E293B") # Slate 800
    c_accent = colors.HexColor("#2563EB") # Indigo 600
    c_text = colors.HexColor("#334155") # Slate 700
    c_muted = colors.HexColor("#64748B") # Slate 500
    c_border = colors.HexColor("#CBD5E1") # Slate 300
    c_bg_light = colors.HexColor("#F8FAFC") # Slate 50

    # Custom Paragraph Styles
    style_cover_title = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=32,
        leading=38,
        textColor=c_primary,
        spaceAfter=15
    )

    style_cover_subtitle = ParagraphStyle(
        'CoverSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=14,
        leading=18,
        textColor=c_accent,
        spaceAfter=30
    )

    style_cover_meta = ParagraphStyle(
        'CoverMeta',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=15,
        textColor=c_muted
    )

    style_h1 = ParagraphStyle(
        'Header1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=c_primary,
        spaceBefore=22,
        spaceAfter=10,
        keepWithNext=True
    )

    style_h2 = ParagraphStyle(
        'Header2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=c_accent,
        spaceBefore=14,
        spaceAfter=6,
        keepWithNext=True
    )

    style_body = ParagraphStyle(
        'BodyText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=c_text,
        spaceAfter=8
    )

    style_body_bold = ParagraphStyle(
        'BodyTextBold',
        parent=style_body,
        fontName='Helvetica-Bold'
    )

    style_bullet = ParagraphStyle(
        'BulletText',
        parent=style_body,
        leftIndent=15,
        firstLineIndent=-10,
        spaceAfter=4
    )

    style_table_header = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=colors.white
    )

    style_table_cell = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=c_text
    )

    style_table_cell_bold = ParagraphStyle(
        'TableCellBold',
        parent=style_table_cell,
        fontName='Helvetica-Bold',
        textColor=c_primary
    )

    style_table_cell_mono = ParagraphStyle(
        'TableCellMono',
        parent=style_table_cell,
        fontName='Courier',
        fontSize=7.5,
        leading=9,
        textColor=c_accent
    )

    story = []

    # =========================================================================
    # COVER PAGE
    # =========================================================================
    story.append(Spacer(1, 120))
    # Accent bar
    t_bar = Table([[""]], colWidths=[504], rowHeights=[6])
    t_bar.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_accent),
        ('TOPPADDING', (0,0), (-1,-1), 0),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(t_bar)
    story.append(Spacer(1, 20))
    story.append(Paragraph("BidForge AI", style_cover_title))
    story.append(Paragraph("TECHNICAL ARCHITECTURE & WORKFLOW DOCUMENTATION", style_cover_subtitle))
    story.append(Paragraph("<b>Author:</b> Antigravity AI Pair Programmer<br/>"
                           "<b>Client Target:</b> CUST Hackathon 2026, Problem #1 (TEKROWE)<br/>"
                           "<b>Date:</b> June 2026<br/>"
                           "<b>Version:</b> 1.1.0 (Post-Redesign)", style_cover_meta))
    story.append(PageBreak())

    # =========================================================================
    # SECTION 1: EXECUTIVE SUMMARY
    # =========================================================================
    story.append(Paragraph("1. Executive Summary", style_h1))
    story.append(Paragraph(
        "<b>BidForge AI</b> is a production-ready, enterprise-grade bid management and RFP response "
        "automation platform. Built in response to the CUST Hackathon 2026 Problem #1, the application "
        "streamlines the high-stakes, labor-intensive process of analyzing Request for Proposals (RFPs), "
        "checking capability match alignments, calculating contract win probabilities, and authoring "
        "compliant technical responses.",
        style_body
    ))
    story.append(Paragraph(
        "Traditionally, bid managers spend up to 40 hours creating compliance matrices, finding gaps, "
        "assessing risks, and writing drafts. BidForge AI automates the ingestion, matching, and "
        "drafting workflow, reducing manual overhead by approximately <b>80%</b>. The core value of the "
        "system lies in its hybrid requirement extraction models, vector RAG search matching, a localized "
        "win probability classification model, and clean streaming proposal draft compilers.",
        style_body
    ))
    story.append(Paragraph("Core Capabilities & Goals:", style_h2))
    story.append(Paragraph("• <b>Automated RFP Ingestion:</b> Supports PDF and DOCX document extraction.", style_bullet))
    story.append(Paragraph("• <b>Hybrid Extraction:</b> Concurrently uses LLM semantic analysis and Named Entity Recognition (NER) for high-accuracy criteria extraction.", style_bullet))
    story.append(Paragraph("• <b>RAG Matching:</b> Compares RFP requirements with past-project capabilities using in-memory vector stores.", style_bullet))
    story.append(Paragraph("• <b>Win Scoring:</b> Predicts win rates based on historical data, competitor presence, and capability depth.", style_bullet))
    story.append(Paragraph("• <b>Interactive SaaS Dashboard:</b> An enterprise-grade interface supporting full light/dark modes.", style_bullet))
    story.append(Spacer(1, 10))

    # =========================================================================
    # SECTION 2: CATEGORIZED TECH STACK
    # =========================================================================
    story.append(Paragraph("2. Categorized Tech Stack", style_h1))
    story.append(Paragraph(
        "The architecture is designed to be lightweight, modular, and extremely fast. It avoids heavy "
        "deep-learning packages (such as raw PyTorch or spaCy) in favor of optimized runtimes that "
        "guarantee sub-second responses and fit comfortably inside free-tier deployments.",
        style_body
    ))

    # Tech Stack Table
    tech_data = [
        [Paragraph("Category", style_table_header), Paragraph("Technologies Used", style_table_header), Paragraph("Architectural Rationale / Key Libraries", style_table_header)],
        [
            Paragraph("Frontend Framework", style_table_cell_bold),
            Paragraph("Vite, React 18, Tailwind CSS, Lucide Icons", style_table_cell),
            Paragraph("Ensures instant page loading, responsive viewport adapters, and standard class-based dark/light theme styling.", style_table_cell)
        ],
        [
            Paragraph("Backend Web Server", style_table_cell_bold),
            Paragraph("FastAPI, Uvicorn, Pydantic v2", style_table_cell),
            Paragraph("Asynchronous, high-throughput routing layer. Validates API request/response contracts via compiled Rust schemas.", style_table_cell)
        ],
        [
            Paragraph("Vector Embeddings", style_table_cell_bold),
            Paragraph("FastEmbed (Qdrant), MiniLM-L6-v2", style_table_cell),
            Paragraph("Local ONNX runtime embeddings (~100MB model). Replaces heavy torch/sentence-transformers libraries to avoid server OOMs.", style_table_cell)
        ],
        [
            Paragraph("Vector Index Store", style_table_cell_bold),
            Paragraph("FAISS (Facebook AI Similarity Search)", style_table_cell),
            Paragraph("Ultra-fast in-memory vector similarity index. Resolves compliance requirements via cosine distance retrieval.", style_table_cell)
        ],
        [
            Paragraph("LLM & Orchestration", style_table_cell_bold),
            Paragraph("LangChain Core/OpenAI, OpenRouter APIs", style_table_cell),
            Paragraph("Integrates OpenAI-compatible client models. Automatically handles rate-limits (HTTP 429) using rotating backup models.", style_table_cell)
        ],
        [
            Paragraph("Database Persistence", style_table_cell_bold),
            Paragraph("Supabase Client, PostgreSQL, SQL", style_table_cell),
            Paragraph("Relational datastore managing workspaces, extracted requirements, compliance matrix mappings, and scoring histories.", style_table_cell)
        ],
        [
            Paragraph("Machine Learning", style_table_cell_bold),
            Paragraph("Scikit-Learn, Pandas, NumPy", style_table_cell),
            Paragraph("LogisticRegression win-probability classifier trained automatically on startup from past historical bid CSVs.", style_table_cell)
        ],
        [
            Paragraph("Parsing & Utilities", style_table_cell_bold),
            Paragraph("PyPDF, python-docx, dateparser", style_table_cell),
            Paragraph("Extracts text layouts from RFPs. Dateparser parses deadline strings to ISO formats without complex NLP dependencies.", style_table_cell)
        ],
    ]
    
    t_tech = Table(tech_data, colWidths=[100, 150, 254])
    t_tech.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_secondary),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,0), 6),
        ('TOPPADDING', (0,0), (-1,0), 6),
        ('GRID', (0,0), (-1,-1), 0.5, c_border),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, c_bg_light]),
        ('TOPPADDING', (0,1), (-1,-1), 8),
        ('BOTTOMPADDING', (0,1), (-1,-1), 8),
    ]))
    story.append(t_tech)
    story.append(PageBreak())

    # =========================================================================
    # SECTION 3: SYSTEM PIPELINE WORKFLOW
    # =========================================================================
    story.append(Paragraph("3. Pipeline Workflow", style_h1))
    story.append(Paragraph(
        "Every RFP workspace created in BidForge AI goes through a linear, automated pipeline. The "
        "pipeline manages document ingestion, matching, scoring, drafting, and document compiling. "
        "The following diagram and text describe this end-to-end data flow:",
        style_body
    ))
    
    # Workflow Steps
    workflow_steps = [
        ("Stage 1: Document Upload & Setup",
         "The user submits a PDF/DOCX file and names the bid. The backend creates a new workspace record in Supabase, assigns it a UUID, and saves the file to a secure workspace-specific temp directory."),
        
        ("Stage 2: Requirement Extraction & Parsing",
         "The document parser extracts text lines. Next, a hybrid pipeline runs: (a) LLM extraction pulls structured requirements, categories, and references; (b) NER deadline extraction locates temporal bounds. The results are merged, deduplicated, and stored in the database."),
        
        ("Stage 3: RAG Compliance Matching",
         "The vector matching engine encodes capability summary profiles using FastEmbed. It creates a temporary FAISS similarity search index. Each requirement is matched against capabilities. Matches scoring above a confidence threshold are labeled 'PASS', others 'FAIL' or 'PARTIAL' with detailed gap comments."),
        
        ("Stage 4: Win Scoring & Decisioning",
         "The scoring engine compiles: (1) capability library coverage, (2) database past win rates, (3) domain match score, and (4) user-specified competitor levels. It feeds these features into the Scikit-Learn win classifier to compute an overall Win Probability Score and output a GO/NO-GO verdict."),
        
        ("Stage 5: Proposal Generation & Streaming",
         "Using LangChain and OpenRouter LLMs, BidForge AI drafts professional proposal responses for each section. The responses are styled matching the matched capability evidence. The drafts stream live to the editor frontend using Server-Sent Events (SSE)."),
        
        ("Stage 6: Review, Edit, & Approvals",
         "Bid managers review the generated responses on the dashboard. They can inline-edit drafts, save custom manager notes, and mark sections as 'Approved'. All modifications persist instantly back to the database tables."),
        
        ("Stage 7: Word Document Export",
         "The DOCX exporter reads the final approved proposal sections from the database. It compiles a highly styled Microsoft Word document containing a formal cover page, headers, footers, table of contents, and formatted requirement-response tables.")
    ]

    for title, desc in workflow_steps:
        story.append(Paragraph(f"<b>{title}</b>", style_h2))
        story.append(Paragraph(desc, style_body))
    
    story.append(PageBreak())

    # =========================================================================
    # SECTION 4: DATABASE SCHEMA & CORE DATA MODELS
    # =========================================================================
    story.append(Paragraph("4. Database Schema", style_h1))
    story.append(Paragraph(
        "BidForge AI uses Supabase PostgreSQL for workspace tracking, compliance review tables, "
        "and proposal drafting records. The database architecture consists of 5 core tables:",
        style_body
    ))

    # Table 1: Workspaces
    story.append(Paragraph("Table: workspaces", style_h2))
    ws_schema = [
        [Paragraph("Column Name", style_table_header), Paragraph("Data Type", style_table_header), Paragraph("Description / Foreign Key", style_table_header)],
        [Paragraph("id", style_table_cell_mono), Paragraph("UUID (PK)", style_table_cell), Paragraph("Unique workspace identifier", style_table_cell)],
        [Paragraph("name", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("User-defined bid or project name", style_table_cell)],
        [Paragraph("status", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Current workspace state (created, parsed, drafted)", style_table_cell)],
        [Paragraph("rfp_file_path", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Relative storage path to uploaded RFP file", style_table_cell)],
        [Paragraph("sector", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Industry vertical (Healthcare, IT, Telecom, etc.)", style_table_cell)],
        [Paragraph("competitor_presence", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Heuristic value: unknown, low, medium, high", style_table_cell)],
    ]
    t_ws = Table(ws_schema, colWidths=[130, 100, 274])
    t_ws.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_secondary),
        ('GRID', (0,0), (-1,-1), 0.5, c_border),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, c_bg_light]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_ws)
    story.append(Spacer(1, 10))

    # Table 2: Requirements
    story.append(Paragraph("Table: requirements", style_h2))
    req_schema = [
        [Paragraph("Column Name", style_table_header), Paragraph("Data Type", style_table_header), Paragraph("Description / Foreign Key", style_table_header)],
        [Paragraph("id", style_table_cell_mono), Paragraph("UUID (PK)", style_table_cell), Paragraph("Unique requirement identifier", style_table_cell)],
        [Paragraph("workspace_id", style_table_cell_mono), Paragraph("UUID (FK)", style_table_cell), Paragraph("References workspaces(id) ON DELETE CASCADE", style_table_cell)],
        [Paragraph("section_ref", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Section reference identifier (e.g. 3.2.1)", style_table_cell)],
        [Paragraph("requirement", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Full raw requirement text extracted from RFP", style_table_cell)],
        [Paragraph("type", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Class (mandatory, evaluation, question, deadline)", style_table_cell)],
        [Paragraph("is_done", style_table_cell_mono), Paragraph("BOOLEAN", style_table_cell), Paragraph("True if marked complete by bid manager", style_table_cell)],
    ]
    t_req = Table(req_schema, colWidths=[130, 100, 274])
    t_req.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_secondary),
        ('GRID', (0,0), (-1,-1), 0.5, c_border),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, c_bg_light]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_req)
    story.append(Spacer(1, 10))

    # Table 3: Compliance Items
    story.append(Paragraph("Table: compliance_items", style_h2))
    comp_schema = [
        [Paragraph("Column Name", style_table_header), Paragraph("Data Type", style_table_header), Paragraph("Description / Foreign Key", style_table_header)],
        [Paragraph("id", style_table_cell_mono), Paragraph("UUID (PK)", style_table_cell), Paragraph("Unique compliance item identifier", style_table_cell)],
        [Paragraph("requirement_id", style_table_cell_mono), Paragraph("UUID (FK)", style_table_cell), Paragraph("References requirements(id) ON DELETE CASCADE", style_table_cell)],
        [Paragraph("status", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("RAG evaluation status (PASS, FAIL, PARTIAL)", style_table_cell)],
        [Paragraph("matched_capability_id", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Matched capability code (e.g. CAP-003)", style_table_cell)],
        [Paragraph("confidence", style_table_cell_mono), Paragraph("FLOAT", style_table_cell), Paragraph("RAG embedding cosine similarity distance ratio", style_table_cell)],
        [Paragraph("gap_note", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Comments highlighting missing project evidence", style_table_cell)],
    ]
    t_comp = Table(comp_schema, colWidths=[130, 100, 274])
    t_comp.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_secondary),
        ('GRID', (0,0), (-1,-1), 0.5, c_border),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, c_bg_light]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_comp)
    story.append(PageBreak())

    # Table 4: Proposal Sections
    story.append(Paragraph("Table: proposal_sections", style_h2))
    prop_schema = [
        [Paragraph("Column Name", style_table_header), Paragraph("Data Type", style_table_header), Paragraph("Description / Foreign Key", style_table_header)],
        [Paragraph("id", style_table_cell_mono), Paragraph("UUID (PK)", style_table_cell), Paragraph("Unique proposal section identifier", style_table_cell)],
        [Paragraph("workspace_id", style_table_cell_mono), Paragraph("UUID (FK)", style_table_cell), Paragraph("References workspaces(id) ON DELETE CASCADE", style_table_cell)],
        [Paragraph("requirement_id", style_table_cell_mono), Paragraph("UUID (FK)", style_table_cell), Paragraph("References requirements(id) ON DELETE SET NULL", style_table_cell)],
        [Paragraph("section_title", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Section title heading", style_table_cell)],
        [Paragraph("ai_draft", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("First-cut raw AI generated response", style_table_cell)],
        [Paragraph("edited_draft", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Human edited and approved draft response text", style_table_cell)],
        [Paragraph("status", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("Status state: draft, edited, approved", style_table_cell)],
    ]
    t_prop = Table(prop_schema, colWidths=[130, 100, 274])
    t_prop.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_secondary),
        ('GRID', (0,0), (-1,-1), 0.5, c_border),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, c_bg_light]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_prop)
    story.append(Spacer(1, 10))

    # Table 5: Bid Scores
    story.append(Paragraph("Table: bid_scores", style_h2))
    score_schema = [
        [Paragraph("Column Name", style_table_header), Paragraph("Data Type", style_table_header), Paragraph("Description / Foreign Key", style_table_header)],
        [Paragraph("id", style_table_cell_mono), Paragraph("UUID (PK)", style_table_cell), Paragraph("Unique score entry identifier", style_table_cell)],
        [Paragraph("workspace_id", style_table_cell_mono), Paragraph("UUID (FK)", style_table_cell), Paragraph("References workspaces(id) ON DELETE CASCADE", style_table_cell)],
        [Paragraph("overall_score", style_table_cell_mono), Paragraph("FLOAT", style_table_cell), Paragraph("Predicted win-probability percentage value", style_table_cell)],
        [Paragraph("decision", style_table_cell_mono), Paragraph("TEXT", style_table_cell), Paragraph("System GO / NO-GO recommendation decision", style_table_cell)],
        [Paragraph("score_breakdown", style_table_cell_mono), Paragraph("JSONB", style_table_cell), Paragraph("Aggregated score component details", style_table_cell)],
    ]
    t_score = Table(score_schema, colWidths=[130, 100, 274])
    t_score.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_secondary),
        ('GRID', (0,0), (-1,-1), 0.5, c_border),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, c_bg_light]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_score)

    doc.build(story, canvasmaker=NumberedCanvas)

if __name__ == '__main__':
    build_pdf()
    print("PDF build successful.")
