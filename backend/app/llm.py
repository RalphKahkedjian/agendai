from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client()

MODEL = "gemini-3.5-flash-lite"


def ask(text: str) -> str:
    response = client.models.generate_content(model=MODEL, contents=text)
    return response.text
