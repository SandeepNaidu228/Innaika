import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

async def send_invitation_email(email: str, room_name: str, token: str):
    """
    Sends an invitation email. 
    Currently mocks sending if SMTP is not fully configured, 
    but prints the invitation link to the console for easy local testing.
    """
    invite_url = f"{settings.FRONTEND_URL}/invite/{token}"
    
    # In a real production app, use an email library like `emails` or `fastapi-mail`
    # connected to SMTP_HOST using settings.SMTP_USER etc.
    
    logger.info(f"--- EMAIL MOCK ---")
    logger.info(f"To: {email}")
    logger.info(f"Subject: You've been invited to join the room '{room_name}' on FocusSense!")
    logger.info(f"Body: Click the link to join: {invite_url}")
    logger.info(f"------------------")
