import os

from dotenv import load_dotenv

from app.core.config import assert_test_database_url, normalize_database_url

load_dotenv()

_test_url = os.getenv("TEST_DATABASE_URL", "")
if _test_url:
    _normalized_test_url = normalize_database_url(_test_url)
    assert_test_database_url(_normalized_test_url)
    os.environ["DATABASE_URL"] = _normalized_test_url
