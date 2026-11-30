---
slug: debugging-java-dependencies-jconf-peru
title: Debugging the Bugs Inside Your Java Dependencies
description: Four OpenTelemetry Java fixes, two live demos and lessons from my
  first full-length English technical talk at JCONF Perú 2026.
excerpt: Four merged fixes in OpenTelemetry Java and what I learned explaining
  them at JCONF Perú 2026.
publishedAt: 2026-11-30
updatedAt: 2026-11-30
topics:
  - Java
  - OpenTelemetry
  - Open Source
  - Debugging
template: deep-dive
draft: false
accent: "#67493a"
---

On November 28, I gave my first full-length technical talk in English at JCONF Perú 2026. The session was called **Debugging the Bugs Inside Your Java Dependencies**.

It lasted 54 minutes, involved four merged contributions to OpenTelemetry Java and included two live demonstrations.

What I wanted to share was not just four fixes, but a way of thinking about code we didn't write.

## When the dependency becomes part of the investigation

When an application behaves unexpectedly, I usually start with the code I control. That's sensible: my own configuration, assumptions and implementation are all possible explanations.

But a dependency is still code. It has resource limits, state transitions, contracts and failure paths. Knowing its public API doesn't necessarily tell me how those things behave internally.

The four cases in this talk illustrate different places where an investigation can lead.

![Four OpenTelemetry Java contributions organized by concurrency, collections, configuration and security](/media/debugging-java-dependencies-jconf-peru/four-bugs-four-boundaries.svg)

## 1. A thread pool isn't necessarily bounded

In [PR #8276](https://github.com/open-telemetry/opentelemetry-java/pull/8276), I worked on the executor used by the JDK HTTP sender.

The original configuration combined an extremely high maximum worker count with a SynchronousQueue. When workers are busy and another submission cannot be handed off, the executor can create another worker.

The important question wasn't whether a thread pool existed. It was what the pool did when it became saturated.

:::artifact{id="otel-http-executor-before-after"}

Bounding the worker count introduces another question: how should rejected work be handled? The merged change routes rejection to the sender's error callback.

This is a potential resource-growth scenario, not a claim that the default OpenTelemetry configuration routinely creates thousands of threads. The distinction matters.

I've written a separate [deep dive into the HTTP sender and its executor](/blog/how-http-client-creates-too-many-threads), including a small Java example that isolates the behavior without a network connection.

## 2. A loop can skip an entry without looking wrong

[PR #8499](https://github.com/open-telemetry/opentelemetry-java/pull/8499) addressed iteration in PooledHashMap.

Imagine two entries in the same bucket, A and B. A is visited first, and the callback removes it. B shifts into index zero. If the loop increments its index, B is missed.

The fix was to traverse the bucket backwards so removing the current entry doesn't skip the next unvisited entry.

:::demo{name="bucket"}

The interesting part is the relationship between the collection and its caller. In the reusable-data metric storage path, removing stale series during collection could cause a live series to be missed for that collection cycle.

A regression test needs to exercise the collision and removal, not merely check that ordinary iteration works.

I covered the mechanism and its limits in [this article about PooledHashMap](/blog/pooled-hashmap).

## 3. Configuration is also a contract

[PR #8668](https://github.com/open-telemetry/opentelemetry-java/pull/8668) concerned the interval configuration key in the Jaeger remote sampler.

This is a different kind of problem. Instead of investigating resource consumption or collection mutation, the relevant question is whether the implementation reads the configuration property the caller is expected to provide.

A configuration test should use a distinguishable non-default value and verify that it reaches the component that consumes it. Otherwise a default value can conceal a mismatch.

It's a small change, but a useful reminder: configuration deserves the same attention as any other interface.

## 4. What happens when something fails?

[PR #8669](https://github.com/open-telemetry/opentelemetry-java/pull/8669) dealt with sensitive configuration information in error messages.

It's easy to focus on whether configuration works when it is valid. But error handling is part of the behavior too. Diagnostic output can travel through application logs, monitoring systems and support tooling.

An error should explain what went wrong without exposing sensitive values unnecessarily.

For this class of issue, checking the exception type alone isn't enough. The contents of the diagnostic output also matter.

## A method I want to keep using

These four cases suggest a practical approach for investigating dependencies:

1. Describe the unexpected behavior and separate observations from assumptions.
2. Identify the dependency version and the implementation path involved.
3. Reduce the problem to the smallest case that preserves the relevant conditions.
4. Understand the underlying mechanism before proposing a change.
5. Establish the boundary of the claim and add a regression test that would catch the original problem.

The last step is especially important. A plausible explanation isn't evidence that the problem occurs under every configuration.

Reading the review discussion can be as valuable as reading the final diff. A maintainer asking for evidence or pointing out a different execution path can change how you understand the issue.

## Explaining the investigation is another skill

Preparing the session made me realize the difference between understanding a bug and explaining it to someone who has never seen the codebase.

I knew the patches, but the audience needed more than the final changes. They needed the context: what behavior mattered, which assumption failed, and how the implementation produced the result.

Both live demonstrations worked, and I covered all four contributions. Watching the recording also gave me concrete things to improve: the transitions between examples, the precision of some explanations, and how much time I spend establishing the problem before revealing the fix.

For future talks, I want to rehearse the complete narrative more often, rather than treating a working demo and a finished slide deck as the end of preparation.

## What's next?

I want to keep contributing to open source and sharing the mechanisms behind the fixes, both through technical writing and conference talks.

Thanks to the PeruJUG team for the opportunity to present at JCONF Perú.

The next time a dependency behaves in a way I can't explain, I want to remember the central idea of this session: treat the library's behavior as something you can investigate, not as something you have to guess.

## Contribution references

- [OpenTelemetry Java #8276](https://github.com/open-telemetry/opentelemetry-java/pull/8276): HTTP sender worker limits.
- [OpenTelemetry Java #8499](https://github.com/open-telemetry/opentelemetry-java/pull/8499): removal during map traversal.
- [OpenTelemetry Java #8668](https://github.com/open-telemetry/opentelemetry-java/pull/8668): remote sampler configuration.
- [OpenTelemetry Java #8669](https://github.com/open-telemetry/opentelemetry-java/pull/8669): sensitive diagnostic output.

The examples and diagram here are explanatory illustrations, not production incident reports or benchmark results.
