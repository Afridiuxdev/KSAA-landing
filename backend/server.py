from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Donation Models
class DonationCreate(BaseModel):
    donor_name: str
    phone: str
    email: str
    address: Optional[str] = None
    nakshatra: Optional[str] = None
    donation_type: str
    amount: int  # Amount in paise (INR * 100)
    currency: str = "INR"

class Donation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order_id: str = Field(default_factory=lambda: f"order_{uuid.uuid4().hex[:16]}")
    donor_name: str
    phone: str
    email: str
    address: Optional[str] = None
    nakshatra: Optional[str] = None
    donation_type: str
    amount: int
    currency: str = "INR"
    status: str = "created"
    payment_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PaymentVerify(BaseModel):
    order_id: str
    payment_id: str
    signature: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Donation Endpoints
@api_router.post("/donations/create-order", response_model=Donation)
async def create_donation_order(donation: DonationCreate):
    """Create a donation order (mock Razorpay order)"""
    donation_obj = Donation(
        donor_name=donation.donor_name,
        phone=donation.phone,
        email=donation.email,
        address=donation.address,
        nakshatra=donation.nakshatra,
        donation_type=donation.donation_type,
        amount=donation.amount,
        currency=donation.currency,
        status="created"
    )
    
    # Convert to dict for MongoDB
    doc = donation_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.donations.insert_one(doc)
    logger.info(f"Donation order created: {donation_obj.order_id} for {donation.donor_name}")
    
    return donation_obj

@api_router.post("/donations/verify-payment")
async def verify_payment(payment: PaymentVerify):
    """Verify payment and update donation status (mock verification)"""
    # In production, this would verify with Razorpay
    # For now, we'll just update the status
    
    result = await db.donations.find_one_and_update(
        {"order_id": payment.order_id},
        {"$set": {"status": "completed", "payment_id": payment.payment_id}},
        return_document=False
    )
    
    if not result:
        raise HTTPException(status_code=404, detail="Order not found")
    
    logger.info(f"Payment verified for order: {payment.order_id}")
    
    return {
        "success": True,
        "message": "Payment verified successfully",
        "order_id": payment.order_id,
        "payment_id": payment.payment_id
    }

@api_router.get("/donations", response_model=List[Donation])
async def get_donations():
    """Get all donations (admin endpoint)"""
    donations = await db.donations.find({}, {"_id": 0}).to_list(1000)
    
    for donation in donations:
        if isinstance(donation.get('created_at'), str):
            donation['created_at'] = datetime.fromisoformat(donation['created_at'])
    
    return donations

@api_router.get("/donations/{order_id}")
async def get_donation_by_order(order_id: str):
    """Get donation by order ID"""
    donation = await db.donations.find_one({"order_id": order_id}, {"_id": 0})
    
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    
    if isinstance(donation.get('created_at'), str):
        donation['created_at'] = datetime.fromisoformat(donation['created_at'])
    
    return donation

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()