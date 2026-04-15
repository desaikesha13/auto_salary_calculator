from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.enums import TA_CENTER, TA_RIGHT, TA_LEFT
from datetime import datetime
import os
from io import BytesIO

def generate_salary_receipt_pdf(
    employee_name: str,
    employee_id: int,
    department: str,
    month: int,
    year: int,
    total_hours: float,
    hourly_rate: float,
    total_salary: float,
    salary_id: int,
    status: str
) -> BytesIO:
    """
    Generate professional salary receipt PDF
    Returns BytesIO object for email attachment
    """
    
    # Create PDF in memory
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, 
                           rightMargin=30, leftMargin=30,
                           topMargin=30, bottomMargin=30)
    
    # Container for PDF elements
    elements = []
    
    # Styles
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#2C3E50'),
        spaceAfter=30,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )
    
    subtitle_style = ParagraphStyle(
        'CustomSubtitle',
        parent=styles['Normal'],
        fontSize=12,
        textColor=colors.HexColor('#7F8C8D'),
        spaceAfter=20,
        alignment=TA_CENTER
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#2C3E50'),
        spaceAfter=12,
        spaceBefore=12,
        fontName='Helvetica-Bold'
    )
    
    # Company Header
    company_name = Paragraph("<b>SALARY CALCULATOR SYSTEM</b>", title_style)
    elements.append(company_name)
    
    receipt_title = Paragraph(f"Salary Receipt - {month}/{year}", subtitle_style)
    elements.append(receipt_title)
    
    elements.append(Spacer(1, 20))
    
    # Receipt Information Table
    receipt_info = [
        ['Receipt ID:', f'#{salary_id}'],
        ['Generated Date:', datetime.now().strftime('%B %d, %Y')],
        ['Status:', status.upper()]
    ]
    
    receipt_table = Table(receipt_info, colWidths=[2*inch, 4*inch])
    receipt_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#34495E')),
        ('TEXTCOLOR', (1, 0), (1, -1), colors.HexColor('#2C3E50')),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    
    elements.append(receipt_table)
    elements.append(Spacer(1, 20))
    
    # Divider Line
    line = Table([['']], colWidths=[6.5*inch])
    line.setStyle(TableStyle([
        ('LINEABOVE', (0, 0), (-1, -1), 2, colors.HexColor('#3498DB')),
    ]))
    elements.append(line)
    elements.append(Spacer(1, 20))
    
    # Employee Information Section
    emp_heading = Paragraph("Employee Information", heading_style)
    elements.append(emp_heading)
    
    employee_data = [
        ['Employee Name:', employee_name],
        ['Employee ID:', f'EMP-{employee_id:04d}'],
        ['Department:', department],
        ['Salary Period:', f'{month}/{year}']
    ]
    
    emp_table = Table(employee_data, colWidths=[2*inch, 4*inch])
    emp_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 11),
        ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#34495E')),
        ('TEXTCOLOR', (1, 0), (1, -1), colors.HexColor('#2C3E50')),
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#ECF0F1')),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('LEFTPADDING', (0, 0), (-1, -1), 15),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#BDC3C7')),
    ]))
    
    elements.append(emp_table)
    elements.append(Spacer(1, 20))
    
    # Salary Calculation Section
    calc_heading = Paragraph("Salary Calculation", heading_style)
    elements.append(calc_heading)
    
    calculation_data = [
        ['Description', 'Rate/Hours', 'Amount'],
        ['Total Hours Worked', f'{total_hours:.2f} hours', ''],
        ['Hourly Rate', f'${hourly_rate:.2f}/hour', ''],
        ['', '', ''],
        ['Gross Salary', '', f'${total_salary:.2f}'],
    ]
    
    calc_table = Table(calculation_data, colWidths=[2.5*inch, 2*inch, 2*inch])
    calc_table.setStyle(TableStyle([
        # Header row
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3498DB')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
        
        # Data rows
        ('FONTSIZE', (0, 1), (-1, -1), 11),
        ('ALIGN', (1, 1), (-1, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        
        # Total row
        ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#2ECC71')),
        ('TEXTCOLOR', (0, -1), (-1, -1), colors.whitesmoke),
        ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, -1), (-1, -1), 14),
        
        # Borders
        ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#BDC3C7')),
        ('BOX', (0, 0), (-1, -1), 2, colors.HexColor('#2C3E50')),
        
        # Padding
        ('TOPPADDING', (0, 0), (-1, -1), 12),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
    ]))
    
    elements.append(calc_table)
    elements.append(Spacer(1, 30))
    
    # Footer Notes
    notes_style = ParagraphStyle(
        'Notes',
        parent=styles['Normal'],
        fontSize=9,
        textColor=colors.HexColor('#7F8C8D'),
        alignment=TA_LEFT
    )
    
    notes = Paragraph("""
    <b>Notes:</b><br/>
    • This is a computer-generated salary receipt and does not require a signature.<br/>
    • Please verify the details and contact HR for any discrepancies.<br/>
    • Keep this receipt for your records.<br/>
    • Payment will be processed as per company policy.
    """, notes_style)
    
    elements.append(notes)
    elements.append(Spacer(1, 20))
    
    # Footer
    footer_style = ParagraphStyle(
        'Footer',
        parent=styles['Normal'],
        fontSize=8,
        textColor=colors.HexColor('#95A5A6'),
        alignment=TA_CENTER
    )
    
    footer_text = Paragraph(f"""
    Generated on {datetime.now().strftime('%B %d, %Y at %I:%M %p')}<br/>
    Salary Calculator System © 2024 | All Rights Reserved<br/>
    For queries, contact: hr@salaryapp.com
    """, footer_style)
    
    elements.append(Spacer(1, 10))
    elements.append(footer_text)
    
    # Build PDF
    doc.build(elements)
    
    # Reset buffer position
    buffer.seek(0)
    return buffer

def save_salary_receipt_locally(
    buffer: BytesIO,
    employee_id: int,
    month: int,
    year: int,
    output_dir: str = "salary_receipts"
) -> str:
    """
    Save PDF to local directory (optional backup)
    Returns the file path
    """
    # Create directory if doesn't exist
    os.makedirs(output_dir, exist_ok=True)
    
    # Generate filename
    filename = f"salary_receipt_{employee_id}_{month}_{year}.pdf"
    filepath = os.path.join(output_dir, filename)
    
    # Save to file
    with open(filepath, 'wb') as f:
        f.write(buffer.getvalue())
    
    return filepath