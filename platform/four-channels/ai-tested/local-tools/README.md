# Local tools test

What a person can replace with free tools on a computer that has no graphics card, measured on a GitHub-hosted runner
(4 virtual CPUs, 16 GB of memory, no GPU). `hardware.json` in the results records the machine that was actually used.

| Job | Tool | Scored against |
|---|---|---|
| speech | faster-whisper, four sizes | LibriSpeech test-clean reference text (CC BY 4.0), clean and with added noise; then audio with nobody speaking |
| voice | Kokoro-82M | round trip: Whisper writes down what Kokoro said, compared with the script. This is a proxy, not a listening test |
| cutout | BiRefNet through rembg | not scored; the outputs are kept so a person can look |
| llm | three local models that fit in 16 GB, one that should not | `tasks.py`: answers computed in code, never by another model |
| hosted | the same questions sent to hosted models through their APIs | same scorer |
| image, video | FLUX.1-schnell and Wan2.1 1.3B through stable-diffusion.cpp | time, plus outputs kept for a person to look at |

Limits that every script must repeat:

- No paid subscription was tested. A paid product is described only by its published price and feature list. No sentence
  may say that a local tool "beats" a paid product.
- A runner is a shared virtual machine. A recent laptop will differ, usually faster.
- Each question is asked once at temperature 0. The totals separate large gaps, not small ones.
