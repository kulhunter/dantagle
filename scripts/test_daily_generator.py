import contextlib
import io
import json
import os
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

from daily_generator import DraftError, main, request_draft


class GeneratorTests(unittest.TestCase):
    def test_review_artifact(self):
        envelope = {"choices": [{"message": {"content": json.dumps({
            "title": "Cómo medir una idea", "excerpt": "Una forma breve.", "body": "Ejemplo hipotético.",
            "slug": "../../index",
        })}}]}

        def send(req, timeout):
            self.assertEqual(req.get_method(), "POST")
            self.assertEqual(timeout, 35)
            self.assertEqual(json.loads(req.data)["messages"][1]["content"], "Medición")
            return io.BytesIO(json.dumps(envelope).encode())

        self.assertEqual(request_draft("example-key", "Medición", send), {
            "status": "draft", "title": "Cómo medir una idea",
            "excerpt": "Una forma breve.", "body": "Ejemplo hipotético.",
        })

    def test_http_failure_does_not_log_response_or_key(self):
        for code in (301, 401, 429, 500):
            def send(req, timeout):
                raise HTTPError(req.full_url, code, "injected-error", {}, io.BytesIO(b"secret"))
            with self.subTest(code=code), self.assertRaises(DraftError) as failure:
                request_draft("example-key", "SEO", send)
            self.assertIn(f"HTTP {code}", str(failure.exception))
            self.assertNotIn("injected-error", str(failure.exception))
            self.assertNotIn("example-key", str(failure.exception))

    def test_unexpected_envelope_and_missing_article(self):
        for envelope in ({"error": {"message": "private"}}, {"choices": []},
                         {"choices": [{"message": {"content": '{"title":""}'}}]}):
            with self.subTest(envelope=envelope), self.assertRaisesRegex(DraftError, "formato"):
                request_draft("example-key", "SEO", lambda *_a, **_kw: io.BytesIO(json.dumps(envelope).encode()))

    def test_missing_key_fails_with_empty_stdout(self):
        stdout = io.StringIO()
        stderr = io.StringIO()
        with patch.dict(os.environ, {"GROQ_API_KEY": "", "BLOG_TOPIC": "SEO"}), \
             contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stderr):
            self.assertEqual(main(), 1)
        self.assertEqual(stdout.getvalue(), "")
        self.assertIn("Falta el secreto", stderr.getvalue())
