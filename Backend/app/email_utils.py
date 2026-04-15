import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication
from dotenv import load_dotenv
from io import BytesIO
from typing import Optional

load_dotenv()

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")
EMAIL_FROM = os.getenv("EMAIL_FROM")
EMAIL_FROM_NAME = os.getenv("EMAIL_FROM_NAME", "Salary System")

def send_salary_email(
    to_email: str, 
    employee_name: str, 
    month: int, 
    year: int,
    total_hours: float, 
    total_salary: float,
    pdf_attachment: Optional[BytesIO] = None,
    pdf_filename: Optional[str] = None
):
    """
    Send monthly salary details to employee with PDF attachment
    
    Args:
        to_email: Recipient email address
        employee_name: Name of the employee
        month: Salary month
        year: Salary year
        total_hours: Total hours worked
        total_salary: Total salary amount
        pdf_attachment: BytesIO object containing PDF data
        pdf_filename: Name for the PDF file
    """
    
    subject = f"Monthly Salary Receipt - {month}/{year}"
    
    html_content = f"""
    <html>
        <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <div style="text-align: center; border-bottom: 3px solid #3498db; padding-bottom: 20px; margin-bottom: 30px;">
                    <h1 style="color: #2c3e50; margin: 0;">Salary Calculator System</h1>
                    <p style="color: #7f8c8d; margin: 10px 0 0 0;">Monthly Salary Receipt</p>
                </div>
                
                <p style="font-size: 16px; color: #2c3e50;">Dear <strong>{employee_name}</strong>,</p>
                
                <p style="color: #555;">Your salary for <strong>{month}/{year}</strong> has been processed successfully.</p>
                
                <div style="background-color: #ecf0f1; padding: 20px; border-radius: 8px; margin: 25px 0;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 12px; border-bottom: 2px solid #bdc3c7; color: #34495e; font-weight: bold;">Total Hours Worked</td>
                            <td style="padding: 12px; border-bottom: 2px solid #bdc3c7; text-align: right; color: #2c3e50; font-size: 18px;">{total_hours:.2f} hrs</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px; color: #34495e; font-weight: bold;">Total Salary</td>
                            <td style="padding: 12px; text-align: right; color: #27ae60; font-size: 24px; font-weight: bold;">${total_salary:,.2f}</td>
                        </tr>
                    </table>
                </div>
                
                <div style="background-color: #e8f6f3; border-left: 4px solid #27ae60; padding: 15px; margin: 20px 0; border-radius: 4px;">
                    <p style="margin: 0; color: #16a085;">
                        <strong>📎 Attachment:</strong> Your detailed salary receipt is attached as a PDF document for your records.
                    </p>
                </div>
                
                <div style="margin: 30px 0; padding: 20px; background-color: #fff3cd; border-radius: 8px; border-left: 4px solid #ffc107;">
                    <h3 style="margin: 0 0 10px 0; color: #856404;">Important Information:</h3>
                    <ul style="margin: 10px 0; padding-left: 20px; color: #856404;">
                        <li>Please verify all details in the attached receipt</li>
                        <li>Contact HR if you find any discrepancies</li>
                        <li>Keep this receipt for your tax records</li>
                        <li>Payment will be processed within 2-3 business days</li>
                    </ul>
                </div>
                
                <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #ecf0f1; text-align: center;">
                    <p style="color: #7f8c8d; font-size: 12px; margin: 5px 0;">
                        This is an automated email. Please do not reply.
                    </p>
                    <p style="color: #7f8c8d; font-size: 12px; margin: 5px 0;">
                        For queries, contact: <a href="mailto:hr@salaryapp.com" style="color: #3498db;">hr@salaryapp.com</a>
                    </p>
                    <p style="color: #95a5a6; font-size: 11px; margin: 15px 0 0 0;">
                        © 2024 Salary Calculator System. All rights reserved.
                    </p>
                </div>
            </div>
        </body>
    </html>
    """
    
    try:
        # Create message
        msg = MIMEMultipart('mixed')
        msg['Subject'] = subject
        msg['From'] = f"{EMAIL_FROM_NAME} <{EMAIL_FROM}>"
        msg['To'] = to_email
        
        # Add HTML content
        html_part = MIMEText(html_content, 'html')
        msg.attach(html_part)
        
        # Add PDF attachment if provided
        if pdf_attachment and pdf_filename:
            pdf_part = MIMEApplication(pdf_attachment.read(), _subtype='pdf')
            pdf_part.add_header('Content-Disposition', 'attachment', filename=pdf_filename)
            pdf_part.add_header('Content-Type', 'application/pdf', name=pdf_filename)
            msg.attach(pdf_part)
            
            # Reset buffer position in case it's needed again
            pdf_attachment.seek(0)
        
        # Send email
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(msg)
        
        print(f"✅ Email sent successfully to {to_email} with PDF attachment")
        return True
        
    except Exception as e:
        print(f"❌ Error sending email to {to_email}: {e}")
        return False

def send_bulk_salary_emails(email_data_list: list):
    """
    Send multiple salary emails with attachments
    
    Args:
        email_data_list: List of dicts with email data and PDF attachments
    """
    success_count = 0
    failed_count = 0
    
    for email_data in email_data_list:
        try:
            success = send_salary_email(
                to_email=email_data['to_email'],
                employee_name=email_data['employee_name'],
                month=email_data['month'],
                year=email_data['year'],
                total_hours=email_data['total_hours'],
                total_salary=email_data['total_salary'],
                pdf_attachment=email_data.get('pdf_attachment'),
                pdf_filename=email_data.get('pdf_filename')
            )
            
            if success:
                success_count += 1
            else:
                failed_count += 1
                
        except Exception as e:
            print(f"Error processing email for {email_data.get('employee_name')}: {e}")
            failed_count += 1
    
    return {
        "total": len(email_data_list),
        "success": success_count,
        "failed": failed_count
    }

def send_test_email(to_email: str):
    """Send a test email to verify configuration"""
    subject = "Test Email - Salary Calculator System"
    
    html_content = """
    <html>
        <body style="font-family: Arial, sans-serif; padding: 20px;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <h2 style="color: #2c3e50; border-bottom: 3px solid #3498db; padding-bottom: 10px;">Email Configuration Test</h2>
                <p style="color: #555; font-size: 16px;">✅ If you're reading this, your email configuration is working correctly!</p>
                <div style="background-color: #e8f6f3; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <p style="margin: 0; color: #16a085;"><strong>SMTP Configuration:</strong></p>
                    <ul style="color: #555;">
                        <li>Host: {SMTP_HOST}</li>
                        <li>Port: {SMTP_PORT}</li>
                        <li>From: {EMAIL_FROM}</li>
                    </ul>
                </div>
                <p style="color: #7f8c8d; font-size: 12px; margin-top: 30px; border-top: 1px solid #ecf0f1; padding-top: 15px;">
                    This is a test email from Salary Calculator System
                </p>
            </div>
        </body>
    </html>
    """
    
    try:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = f"{EMAIL_FROM_NAME} <{EMAIL_FROM}>"
        msg['To'] = to_email
        
        html_part = MIMEText(html_content, 'html')
        msg.attach(html_part)
        
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(msg)
        
        print(f"✅ Test email sent successfully to {to_email}")
        return True
        
    except Exception as e:
        print(f"❌ Error sending test email: {e}")
        return False