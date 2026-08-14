"""Deterministic privacy scanner for the v0 Vault."""

import re
from dataclasses import dataclass


@dataclass(frozen=True)
class PrivacyFinding:
    """One detected PII occurrence."""

    pii_type: str
    value: str
    start: int
    end: int


@dataclass(frozen=True)
class PrivacyScanResult:
    """Privacy scan aggregate."""

    contains_pii: bool
    pii_types_found: list[str]
    findings: list[PrivacyFinding]
    sensitivity_level: str


class PrivacyScanner:
    """Scan common PII without sending document content to a third party."""

    PATTERNS = {
        "email": re.compile(r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.I),
        "phone": re.compile(r"(?<!\d)(?:\+?33\s?[1-9](?:[\s.-]?\d{2}){4}|0[1-9](?:[\s.-]?\d{2}){4})(?!\d)"),
        "iban": re.compile(r"\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b", re.I),
        "ipv4": re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b"),
    }

    def scan(self, text: str) -> PrivacyScanResult:
        """Return findings and a conservative sensitivity classification."""
        findings: list[PrivacyFinding] = []
        for pii_type, pattern in self.PATTERNS.items():
            findings.extend(
                PrivacyFinding(pii_type, match.group(0), match.start(), match.end())
                for match in pattern.finditer(text)
            )
        findings.sort(key=lambda finding: finding.start)
        types = sorted({finding.pii_type for finding in findings})
        sensitivity = "restricted" if any(t in types for t in ("iban", "email", "phone")) else (
            "internal" if types else "unknown"
        )
        return PrivacyScanResult(bool(findings), types, findings, sensitivity)
