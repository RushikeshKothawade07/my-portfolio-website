from fastapi import APIRouter, Depends, Request, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.profile_schemas import ContactFormRequest, ContactFormResponse
from app.services.contact_service import handle_contact_submission

router = APIRouter(prefix="/api", tags=["Contact"])

@router.post("/contact", response_model=ContactFormResponse)
async def submit_contact(
    form_data: ContactFormRequest,
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    client_ip = request.client.host if request.client else "unknown"
    
    try:
        success = await handle_contact_submission(form_data, client_ip, db)
        if success:
            return ContactFormResponse(
                success=True,
                message="Thank you for reaching out! Your message has been received successfully."
            )
        else:
            raise HTTPException(status_code=400, detail="Unable to process message.")
    except Exception as e:
        raise HTTPException(status_code=500, detail="An error occurred while sending your message. Please try again.")
