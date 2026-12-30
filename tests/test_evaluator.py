import unittest

from evaluator import _render_prompt


class RenderPromptTests(unittest.TestCase):
    def test_format_conversion_is_literal(self):
        self.assertEqual(
            _render_prompt("Literal: {input_text!r}\nEmail: {input_text}", "Hello"),
            "Literal: {input_text!r}\nEmail: Hello",
        )

    def test_plain_json_braces_are_literal(self):
        self.assertEqual(
            _render_prompt('Example: {"category": "billing"}\nEmail: {input_text}', "Hello"),
            'Example: {"category": "billing"}\nEmail: Hello',
        )

    def test_escaped_braces_and_repeated_placeholders(self):
        email = r"Hello \1 {input_text}"
        self.assertEqual(
            _render_prompt('{{"category": "billing"}} {{input_text}} {input_text} {input_text}', email),
            f'{{"category": "billing"}} {{input_text}} {email} {email}',
        )

    def test_appends_email_when_placeholder_is_missing(self):
        self.assertEqual(
            _render_prompt("Keep {{braces}}  \n", "Hello"),
            "Keep {{braces}}\n\nEmail:\nHello",
        )
