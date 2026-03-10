from motor.motor_asyncio import AsyncIOMotorClient
import os

# Connect to MongoDB container
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGODB_URL)

database = client.dog_emotion_db
users_collection = database.get_collection("users")
predictions_collection = database.get_collection("predictions")
