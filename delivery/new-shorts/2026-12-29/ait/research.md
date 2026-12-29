# Research — AIT-NS-20261229-CTXWINDOW (new)

## Topic
Context window vs memory in AI chat systems.

## Verified points
- LLMs process input tokens within a model/context limit; text outside that window is not directly visible.
- Long chats may require truncation/summarization/selection strategies, which can make earlier details unavailable.
- "Memory" features/products are separate mechanisms for persisting selected info across sessions; not the same as the immediate context window.

## Sources
- OpenAI API docs (text/models/context concepts): https://platform.openai.com/docs/guides/text
- Anthropic docs (context windows): https://docs.anthropic.com/en/docs/build-with-claude/context-windows
- Gemini API docs (long context): https://ai.google.dev/gemini-api/docs/long-context

## Originality / exclusion check
- No prior AI Tested topic in production-state about context window vs memory. Prior AIT video was AI Overviews glue-on-pizza/eat-rocks.

## Safety
- No fabricated benchmark numbers; explanatory/accurate.
