from sqlalchemy.ext.asyncio import AsyncSession
from app.models.db_models import ContactMessageModel
from app.schemas.profile_schemas import ContactFormRequest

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

    return True
