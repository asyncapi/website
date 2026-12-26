---
title: Adopting AI in the AsyncAPI Generator
date: 2026-12-17T00:00:00+05:30
type: Engineering
tags:
  - Generator
  - AI
  - Community
cover: /img/posts/adopting-ai-in-the-asyncapi-generator.webp
coverCaption: An AI-labelled processor mounted on a detailed circuit board.
authors:
  - name: Adi Boghawala
    photo: /img/avatars/adiboghawala.webp
    link: https://www.linkedin.com/in/adi-boghawala/
    byline: AsyncAPI Maintainer
  - name: Lukasz Gornicki
    photo: /img/avatars/lpgornicki.webp
    link: https://www.linkedin.com/in/lukasz-gornicki-a621914/
    byline: AsyncAPI Maintainer
excerpt: How the AsyncAPI Generator team uses shared guidelines, an AI usage policy, and reusable skills to support contributors and maintainers.
---

## Where we started

We already used CodeRabbitAI to review every pull request. It was good at syntax, linting and common best practices, but it knew nothing about our architecture, the conventions that differ between packages, or decisions we had made on purpose. As a result it kept asking for things we had deliberately left out, and contributors had to work out which of its comments mattered.

Fixing that turned into something bigger. Over this year, we changed how AI is used across the AsyncAPI Generator repository. It started with the review bot, then reached the coding agents contributors bring along, and how we work as maintainers.

## One rulebook for the bot and the agents

CodeRabbitAI has a knowledge base feature: it reads guideline files from your repository and uses them during review. So the first thing we did was update our [CodeRabbitAI configuration](https://github.com/asyncapi/generator/blob/master/.coderabbit.yaml) to point it at the ones we had: the pull request checklist, the development guide, and the contributing guide. The problem was that they didn't cover everything. The rest of our rules were spread across package READMEs and inline comments.

To fix that, we pulled everything into one file, [AGENTS.md](https://github.com/asyncapi/generator/blob/master/AGENTS.md), and added it to the same configuration, so the agents writing code and the bot reviewing it follow the same rules. It opens with a map of the monorepo, then covers the rules that apply everywhere (tooling versions, linting, commit format, documentation, releases). After that, each package gets its own section describing its role and conventions.

To check whether this worked, we compared two groups of 61 merged pull requests written by people: every pull request opened after [AGENTS.md](https://github.com/asyncapi/generator/blob/master/AGENTS.md) was merged, and the last 61 merged before we changed the bot's configuration. Each review thread CodeRabbitAI opened counts as one suggestion.

| Metric | Before | After |
|:--|--:|--:|
| Total suggestions | 259 | 164 |
| Avg. threads per pull request | 4.25 | 2.69 |
| Suggestion acceptance rate | 27.0% | 65.9% |

*CodeRabbitAI review metrics*

The bot now comments less, and contributors act on most of what it says.

## The contributor is still the author

[AGENTS.md](https://github.com/asyncapi/generator/blob/master/AGENTS.md) tells an agent how to write code that fits the repository. It says nothing about what we expect from the person who submits that code. We filled that gap with an [AI usage policy](https://www.asyncapi.com/docs/tools/generator/ai-policy) for contributors. It rests on one statement: AI tools are instruments; humans are the only authors.

Every rule in the policy comes from that. Contributors must review and understand everything they submit, remove unrelated changes the tool slipped in, and be able to explain any part of it when a maintainer asks. The policy says outright that "The AI wrote it" is not an answer, and maintainers may close a pull request its author can't explain.

The policy also asks for disclosure. Every pull request description includes this section:

> **AI assistance**
>
> - [x] This PR was created with AI assistance - Generated-by: Claude Code 2.1.325 (claude-opus-5-5)
> - [ ] No AI assistance was used

A CI workflow checks that one of the two boxes is ticked and leaves a comment with instructions if neither is. The policy is upfront about the limits of this check: it only confirms that a declaration exists. We treat disclosure as a sign of good faith, and it does not count against the contributor. Since the policy came in, 45 of the 52 pull requests merged from people declared AI assistance, about 87%, and they came from 15 different contributors.

We also published a guide to the [AI tools](https://www.asyncapi.com/docs/tools/generator/ai-tooling) the project runs on contributions: CodeRabbitAI for review, and Dosu for answering questions in issues and on Slack. It explains how to work with each tool and how much weight to give what it says. Both are advisory, and neither can approve a change.

## Approval before code

Coding agents have made it cheap to open a pull request, and many open source projects now get more of them than their maintainers can review. So we moved the first decision to the issue, before any code is written.

Every new issue gets an `Awaiting Approval` label. If the work makes sense, a core maintainer comments `/approve` and the label changes to `Approved Issue`. If anyone other than a maintainer opens a pull request that links to an unapproved issue, or to no issue at all, it is closed automatically with a comment explaining why. The full flow is in our [issue approval process](https://www.asyncapi.com/docs/tools/generator/contributing#issue-approval-process).

This helps with security too. If someone we don't know opens a pull request without an approved issue, it is closed before a maintainer spends time on it or runs its code. Approval covers the idea and not the code, so every pull request that gets through still needs a full review.

## Turning repeated work into skills

With the rules written down, the next problem was work we kept repeating by hand. The clearest example was template components. The same component often exists in several templates, and we regularly move those duplicates into a shared package. The steps are always the same, and it's easy to miss one.

We turned that job into a skill: a file of instructions a coding agent follows whenever it does that task. Every skill we've written since has the same outline: when to use it, preconditions to check before doing any work, a research phase, the execution steps, verification, and a list of things the skill must not be used for. CodeRabbitAI also [picks up skills automatically](https://docs.coderabbit.ai/knowledge-base/code-guidelines#agent-skills), whichever supported coding agent they were written for.

We now have eight skills. Each is built around a check it must pass or a limit it must not cross. Two examples:

- **[bake-in-template](https://github.com/asyncapi/generator/tree/master/.claude/skills/bake-in-template)** moves a standalone template into the generator and rewrites it for React and the v3 Parser API. A lead agent splits the work across six specialists, and a person has to confirm the result works before it counts as done.
- **[review-pr-security](https://github.com/asyncapi/generator/tree/master/.claude/skills/review-pr-security)** helps a maintainer decide whether a pull request is safe to run and merge. It combines scripted checks with independent reviews by different models, and it never checks out or runs the pull request's code.

The other six cover the component migration that started all this, porting features between clients, pinning GitHub Actions, adding template types, checking the template tutorials, and resolving review comments. All [eight](https://github.com/asyncapi/generator/tree/master/.claude/skills) have one thing in common: they're for us, not for the people who use the generator.

## What's next

The biggest step ahead is taking skills to users. Every skill so far is for maintainers and contributors. We want to offer plugins that help a user write a template or generate code from their AsyncAPI document, inside the coding agent they already use. Code that an agent writes directly changes with the model and the prompt. So the plugin will call the generator behind the scenes, which keeps the output deterministic and free of AI slop.

Review is still the slow part. Coding agents have made it quicker to write a change, but not to check one. And a pull request from someone we don't know has to be treated as a possible attack on the maintainer's machine, the CI pipeline, or the AI tools that read it. That takes human attention on every pull request, and review-pr-security is only a first step. We want to make review faster while keeping the final decision with a person.

We also plan to bake in the remaining archived templates, measure how much the skills save us, and speed up the slower verification steps.

> Cover image by [Igor Omilaev](https://unsplash.com/@omilaev) on [Unsplash](https://unsplash.com/photos/a-computer-chip-with-the-letter-a-on-top-of-it-eGGFZ5X2LnA).
