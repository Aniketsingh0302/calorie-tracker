from pwdlib import PasswordHash
from datetime import datetime, timedelta,timezone
from config import settings
import jwt

_hasher = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return _hasher.verify(password, password_hash)


def create_access_token(user_id:str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes = settings.access_token_expire_minutes)
    payload = {
        "sub":user_id,
        "exp":expire
    }
    return jwt.encode(payload, settings.jwt_secret_key,algorithm=settings.jwt_algorithm)

def decode_access_token(token:str) -> str:
    try:
        payload = jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])
    except jwt.InvalidTokenError:
        return None
    return payload.get("sub")
