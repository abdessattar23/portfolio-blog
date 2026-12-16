---
slug: jakarta-cookie-attributes
repository: jakartaee/rest
number: 1376
shortTitle: Cookie attribute preservation
topic: HTTP · API correctness
title: Preserve security attributes when copying cookies
summary: Preserve NewCookie attributes when copying through Jakarta REST cookie constructors and builders.
problem: Copying a NewCookie through APIs accepting Cookie could lose attributes that were specific to NewCookie.
change: Copy the existing attributes while retaining historical defaults for plain Cookie instances and precedence for explicit overrides.
verification: Tests cover attribute preservation, defaults, null attributes, overrides and custom builder construction.
boundary: This is an upstream API correctness fix, not a separately claimed CVE.
---
