"""Privacy scanner behavior tests."""

from app.engine.privacy_scanner import PrivacyScanner


def test_scanner_detects_email_and_phone() -> None:
    """An email and a French phone number are classified as restricted PII."""
    result = PrivacyScanner().scan("Contact: alice@example.com ou 06 12 34 56 78")
    assert result.contains_pii is True
    assert result.pii_types_found == ["email", "phone"]
    assert result.sensitivity_level == "restricted"
    assert len(result.findings) == 2


def test_scanner_does_not_flag_plain_text() -> None:
    """A normal paragraph remains unclassified."""
    result = PrivacyScanner().scan("Le contrat est valable douze mois.")
    assert result.contains_pii is False
    assert result.pii_types_found == []
