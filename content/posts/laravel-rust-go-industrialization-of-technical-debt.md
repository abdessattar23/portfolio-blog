---
slug: laravel-rust-go-industrialization-of-technical-debt
title: "Laravel Rust, Laravel Go: The Industrialization of Technical Debt"
description: "Laravel Rust and Laravel Go reveal a growing problem in AI-driven
  software engineering: generating frameworks is getting cheaper, but
  maintaining them remains expensive."
excerpt: AI has made software cheaper to build. Nobody said it made software
  cheaper to maintain.
publishedAt: 2026-12-03
updatedAt: 2026-12-03
topics:
  - Laravel
  - Rust
  - Go
  - AI
  - Open Source
  - Security
template: deep-dive
draft: false
---

*AI has made software cheaper to build. Nobody said it made software cheaper to maintain.*

Laravel Rust on Tuesday. Laravel Go on Wednesday. At this rate, we might have Laravel Zig by Christmas.

The software industry has developed a rather strange obsession. Everything needs to be rewritten in Rust or Go, preferably with AI, accompanied by a benchmark showing how inefficient the previous implementation was.

And apparently, we're supposed to call this progress.

I think Taylor Otwell may have made one of the most questionable engineering bets of his career. Not because Rust or Go are bad languages, but because of the engineering philosophy behind these releases.

## Fifteen years in two months

In his [letter to the Laravel community](https://laravel.com/blog/a-letter-to-the-laravel-community), Taylor explains how he built Laravel Rust in approximately two months, making extensive use of cloud-based coding agents.

Two months.

Laravel PHP has existed for fifteen years. Fifteen years of production incidents, security disclosures, architectural mistakes, community contributions, performance improvements and unexpected edge cases.

You can reproduce the features of a fifteen-year-old framework in two months. You cannot reproduce fifteen years of experience in two months.

There is a fundamental difference between feature parity and operational maturity, and our industry seems increasingly incapable of distinguishing between the two.

A framework is not mature because it implements authentication, queues, middleware and database abstractions. It is mature because those implementations have survived years of people using them incorrectly, maliciously and at scales their original authors never anticipated.

Production is a remarkably effective test suite. Unfortunately, it takes time to run.

## Congratulations, your benchmark is faster

Laravel published a [benchmark](https://laravel.com/blog/laravel-rust-benchmark) showing Laravel Rust achieving approximately 18 times the throughput of Laravel PHP in the best successful ten-second windows of its ramp test.

The results are genuinely impressive.

However, another part of the same benchmark deserves considerably more attention.

| Metric at 50 requests/sec | Laravel PHP | Laravel Rust |
|---|---:|---:|
| Median latency | 78 ms | 62 ms |
| p99 latency | 127 ms | 117 ms |
| Peak recorded CPU usage | 52.4% | 4.2% |
| Peak recorded memory usage | 134 MB | 16 MB |

Separately, median cold cloud build time was 27 seconds for PHP and 181 seconds for Rust.

The resource efficiency is excellent. Nobody needs to deny that.

But the benchmark involves two read-only endpoints and a deliberately small database. It doesn't represent an enterprise application with complex authorization rules, distributed transactions, external integrations and unpredictable workloads.

If your production application is spending most of its time waiting for a database or an external API, switching to Rust will not magically fix your architecture.

Before proposing a migration, an engineer should identify the bottleneck, quantify its impact, evaluate alternatives and calculate the cost of the migration.

Apparently, that process is considerably less exciting than putting an 18× performance improvement on a landing page.

## Rust is memory-safe. Your application isn't.

One of the most irritating assumptions surrounding Rust is that memory safety somehow translates into application security.

It doesn't.

The borrow checker doesn't understand your authorization policies. It doesn't know whether a user should have access to another tenant's data. It doesn't understand whether a session should have expired or whether an operation violates a business invariant.

Consider this illustrative Rust function:

```rust
async fn get_invoice(
    invoice_id: u64,
    repository: &InvoiceRepository,
) -> Result<Invoice, Error> {
    repository.find_by_id(invoice_id).await
}
```

No dangling pointers. No use-after-free. No obvious memory corruption.

Depending on how this function is exposed, it could still allow one customer to retrieve another customer's invoice.

The compiler is happy. Your security team is not.

Having spent time investigating vulnerabilities in established open-source libraries, I find this distinction particularly important. Some of the most interesting security defects have nothing to do with memory management. They emerge from subtle interactions between components, unexpected inputs and incorrect assumptions about what another part of the system guarantees.

Rust eliminates important classes of vulnerabilities when its safety guarantees apply. It does not eliminate the need for engineers who understand security.

Neither does Go. Neither does AI.

## Who maintains this thing?

This is where the discussion becomes uncomfortable.

Taylor stated in [Laravel's announcement](https://laravel.com/blog/laravel-rust-and-laravel-cloud-for-every-framework):

> For the last year, I have not written a single line of code by hand.

I have absolutely no problem with that statement in isolation. I use AI extensively myself.

But writing code and understanding code are two different activities.

The [Laravel Rust](https://laravel.com/blog/introducing-laravel-for-rust) and [Laravel Go](https://laravel.com/blog/introducing-laravel-for-go) announcements envision a future in which humans increasingly delegate both writing and reading application code to machines.

That is a much more consequential proposition.

When a critical vulnerability is reported, who understands the affected subsystem well enough to determine the root cause?

When an AI-generated patch fixes a vulnerability but introduces a regression in another component, who recognizes it?

When the documentation, implementation and tests disagree, who determines which one is correct?

An agent can generate a patch. An agent can generate tests for that patch. An agent can even review the patch.

But having three agents agree on the same incorrect assumption does not make that assumption correct.

The concern is not whether Taylor personally types Rust code. The concern is whether the organization maintaining these frameworks has sufficient independent expertise to understand, review and secure everything it ships.

Taylor says he personally curated the APIs, conventions and documentation. That matters, but the depth of implementation review cannot simply be inferred from the quality of the APIs.

## Your company is not a beta testing program

Laravel plans to declare its Rust framework stable after approximately six to eight weeks of feedback, according to its [launch announcement](https://laravel.com/blog/laravel-rust-and-laravel-cloud-for-every-framework).

As an enterprise engineer, I would struggle to justify migrating critical infrastructure to either of these frameworks today.

Not because they are guaranteed to contain critical vulnerabilities. I haven't established that.

Because the uncertainty is enormous, and the organization adopting them assumes the consequences.

Imagine migrating a production application containing sensitive customer data. Your infrastructure costs decrease, your benchmarks improve, and management is delighted.

Then suppose security advisories start arriving.

Your team needs to investigate whether each vulnerability affects your deployment, update dependencies, run regression tests, coordinate releases and monitor production behavior.

That is work. Expensive, repetitive, frequently inconvenient work.

And suddenly, the infrastructure savings aren't the only numbers that matter.

Before adopting either framework for critical systems, I would want to see:

- Independent security assessments.
- Experienced Rust and Go maintainers.
- Clearly defined security support and disclosure policies.
- Extensive adversarial and integration testing.
- Backward compatibility commitments.
- Meaningful production experience.

A beta framework becoming stable is a release milestone. It is not a certificate of trustworthiness.

## Open source has a maintenance problem, not a generation problem

Open source was already struggling with sustainability before generative AI arrived.

Maintainers were overwhelmed by issues, pull requests, security reports and the expectations of companies consuming their software without contributing anything back.

Now we have introduced a technology capable of producing entire frameworks in weeks.

What happens when the amount of software being created grows exponentially, but the number of people capable of understanding and maintaining that software doesn't?

We create more dependencies. More attack surfaces. More compatibility obligations. More security-sensitive implementations competing for limited human attention.

Laravel now has three framework implementations to develop and support. Even when they share conventions, each has its own language semantics, dependency ecosystem, runtime behavior and potential failure modes.

A security defect fixed in one implementation may need to be investigated separately in the others.

The maintenance cost does not disappear because an agent generated the initial implementation.

We have dramatically reduced the cost of creating technical obligations without demonstrating an equivalent reduction in the cost of fulfilling them.

That is what I mean by the industrialization of technical debt.

## A commercially smart decision can still be an engineering gamble

I understand Taylor's motivation.

Laravel Cloud can reach more developers by expanding beyond PHP. Rust and Go offer legitimate advantages. Laravel's conventions could make both languages more accessible to developers building web applications.

Laravel PHP is also not being abandoned. Taylor has explicitly committed to its continued development.

From a business perspective, the expansion makes sense.

But Laravel's reputation was earned through years of engineering and community work. That reputation cannot automatically be inherited by two new implementations just because they share the same name.

Would I experiment with Laravel Rust? Absolutely.

Would I recommend migrating an established enterprise application to it right now? Absolutely not.

There is nothing inherently wrong with rewriting software. There are excellent examples of migrations to Rust and Go that solved real, measurable engineering problems.

What I oppose is the growing tendency to treat rewriting software as innovation in itself, particularly when AI makes the initial implementation deceptively cheap.

## What are we actually celebrating?

I don't want Laravel Rust or Laravel Go to fail. I want them to succeed for the right reasons.

I want them to earn trust through engineering, security research, transparency and years of reliable operation. Not inherit it through branding, benchmarks and AI-generated feature lists.

The most impressive thing about Laravel was never how quickly Taylor could write it.

It was that he and its community maintained it for fifteen years.

That is the achievement worth celebrating.

AI can generate a framework over a weekend. The difficult part starts on Monday.

And no benchmark measures that.

*This article is an opinion piece about engineering and operational risk, not a security audit of Laravel Rust or Laravel Go. The example above is illustrative, not a reported vulnerability in either framework.*
