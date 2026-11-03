import os
import smtplib
import asyncio
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.db_models import ContactMessageModel
from app.schemas.profile_schemas import ContactFormRequest

def send_email_sync(target_email: str, sender_name: str, sender_email: str, subject: str, message_body: str):
    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER", "")
    smtp_pass = os.getenv("SMTP_PASSWORD", "")

    # If no SMTP_USER credentials configured yet in .env, log email alert
    if not smtp_user or not smtp_pass:
        print(f"[CONTACT NOTIFICATION] New inquiry from {sender_name} ({sender_email}): '{subject}' -> Queued for {target_email} (Configure SMTP_USER & SMTP_PASSWORD in .env for direct Gmail delivery)")
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"🔔 Portfolio Inquiry: {subject} (from {sender_name})"
    msg["From"] = f"Rushikesh Portfolio <{smtp_user}>"
    msg["To"] = target_email
    msg["Reply-To"] = sender_email

    html_content = f"""
    <html>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #121312; color: #f3f4f6; padding: 24px;">
        <div style="max-width: 600px; margin: 0 auto; background: #181a18; border: 1px solid #2b302b; border-radius: 12px; padding: 28px;">
          <h2 style="color: #b8f36b; margin-top: 0; font-size: 20px;">New Portfolio Contact Message</h2>
          <div style="background: #121312; border: 1px solid #262a26; border-radius: 8px; padding: 16px; margin: 16px 0;">
            <p style="margin: 0 0 8px 0;"><strong>Sender:</strong> {sender_name} &lt;<a href="mailto:{sender_email}" style="color: #b8f36b;">{sender_email}</a>&gt;</p>
            <p style="margin: 0;"><strong>Subject:</strong> {subject}</p>
          </div>
          <p style="font-size: 13px; color: #9ca3af; text-transform: uppercase; font-weight: bold; margin-bottom: 8px;">Message Content:</p>
          <div style="background: #141614; border: 1px solid #2b302b; border-radius: 8px; padding: 16px; white-space: pre-wrap; line-height: 1.6; color: #e5e7eb;">{message_body}</div>
          <hr style="border: 0; border-top: 1px solid #2b302b; margin: 24px 0;" />
          <p style="font-size: 11px; color: #9ca3af; margin: 0;">Dispatched automatically to {target_email} from your personal portfolio at rushikesh.dev</p>
        </div>
      </body>
    </html>
    """
    msg.attach(MIMEText(html_content, "html"))

    try:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=12) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
            print(f"[EMAIL DISPATCHED] Successfully sent email notification to {target_email}")
    except Exception as e:
        print(f"[EMAIL ERROR] Failed to send email via SMTP: {e}")

async def handle_contact_submission(
    form_data: ContactFormRequest,
    client_ip: str,
    db: AsyncSession
) -> bool:
    # 1. Anti-spam honeypot check: If the hidden honeypot field is filled, silently discard
    if form_data.honeypot and len(form_data.honeypot.strip()) > 0:
        return True # Return true so bots don't learn they got caught, but do not save

    # 2. Persist in database
    message = ContactMessageModel(
        name=form_data.name.strip(),
        email=form_data.email.strip().lower(),
        subject=form_data.subject.strip(),
        message=form_data.message.strip(),
        ip_address=client_ip
    )
    db.add(message)
    await db.commit()
    await db.refresh(message)

    # 3. Synchronously dispatch real email notification within request lifecycle (Serverless safe)
    target_email = os.getenv("NOTIFICATION_EMAIL", "rushikeshkothawade21@gmail.com")
    try:
        await asyncio.wait_for(
            asyncio.to_thread(
                send_email_sync,
                target_email,
                form_data.name.strip(),
                form_data.email.strip(),
                form_data.subject.strip(),
                form_data.message.strip()
            ),
            timeout=4.0
        )
    except Exception as e:
        print(f"[CONTACT EMAIL LOG] Email dispatch note: {e}")

    return True
