---
slug: jackson-deduction
repository: FasterXML/jackson-databind
number: 6563
shortTitle: Polymorphic deduction
topic: Security · Deserialization
title: Keep polymorphic deduction property-based
summary: Reported and contributed to the upstream fix for CVE-2026-150521 in Jackson Databind.
problem: Deduction could accept explicit type identifiers from input instead of relying solely on properties.
change: The final merged fix prevents deduction from reading explicit input type identifiers, preserving property-based subtype selection.
verification: The merged pull request includes regression tests for ordinary property deduction, invalid input and default implementation handling.
boundary: The initial proposed base-type validation change was revised during review.
---
