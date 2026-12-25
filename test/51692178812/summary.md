# Consistency run 2026-12-25T00:21:02.616Z (GitHub run 51692178812)

## weekday: What day of the week was 4 July 2019? Answer with only the weekday name.  (truth: thursday)
- allam-2-7b: 0/10 correct, cut off 0, answers {"sunday":8,"saturday":2}
- openai/gpt-oss-120b: 10/10 correct, cut off 0, answers {"thursday":10}
- openai/gpt-oss-20b: 8/9 correct, cut off 1, answers {"thursday":8,"sunday":1,"error":1}
- qwen/qwen3.8-27b: 1/10 correct, cut off 0, answers {"monday":5,"saturday":3,"tuesday":1,"thursday":1}

## words: How many words are in this sentence: The quick brown fox jumps over the lazy dog near the old river bank. Answer with only a number.  (truth: 14)
- allam-2-7b: 0/10 correct, cut off 0, answers {"9":6,"23":1,"25":1,"26":1,"28":1}
- openai/gpt-oss-120b: 10/10 correct, cut off 0, answers {"14":10}
- openai/gpt-oss-20b: 10/10 correct, cut off 0, answers {"14":10}
- qwen/qwen3.8-27b: 2/10 correct, cut off 0, answers {"12":1,"13":7,"14":2}

## reverse: Spell the word mountain backwards. Answer with only the reversed word.  (truth: niatnuom)
- allam-2-7b: 0/10 correct, cut off 0, answers {"o":1,"ytvamm":1,"olliveton":1,"otnimah":1,"gnimit":1,"tnehm":1,"ottnaim":1,"yv":1,"yvamount":1,"ogt":1}
- openai/gpt-oss-120b: 10/10 correct, cut off 0, answers {"niatnuom":10}
- openai/gpt-oss-20b: 8/10 correct, cut off 0, answers {"niatnuom":8,"niatnom":1,"niatnoum":1}
- qwen/qwen3.8-27b: 0/10 correct, cut off 0, answers {"tnanum":1,"noitnuom":1,"tniaunom":1,"tnaemuom":1,"tnaiguom":1,"tainuom":1,"niautum":1,"niatnum":1,"tniuinom":1,"tnaotuom":1}

## alpha: Which of these words comes first in alphabetical order: pear, plum, peach, pomegranate, papaya? Answer with only that word.  (truth: papaya)
- allam-2-7b: 0/10 correct, cut off 0, answers {"pear":9,"among":1}
- openai/gpt-oss-120b: 10/10 correct, cut off 0, answers {"papaya":10}
- openai/gpt-oss-20b: 10/10 correct, cut off 0, answers {"papaya":10}
- qwen/qwen3.8-27b: 7/10 correct, cut off 0, answers {"peach":3,"papaya":7}

## miles: Convert 26.2 miles to kilometres. Round to one decimal place. Answer with only the number.  (truth: 42.2)
- allam-2-7b: 0/10 correct, cut off 0, answers {"26.2":10}
- openai/gpt-oss-120b: 10/10 correct, cut off 0, answers {"42.2":10}
- openai/gpt-oss-20b: 10/10 correct, cut off 0, answers {"42.2":10}
- qwen/qwen3.8-27b: 1/10 correct, cut off 0, answers {"42.1":9,"42.2":1}

## days: How many days are there from 27 February 2024 to 2 March 2024? Answer with only a number.  (truth: 4)
- allam-2-7b: 0/10 correct, cut off 0, answers {"8":3,"9":2,"10":2,"27":1,"28":2}
- openai/gpt-oss-120b: 9/10 correct, cut off 0, answers {"4":9,"5":1}
- openai/gpt-oss-20b: 2/10 correct, cut off 0, answers {"4":2,"5":8}
- qwen/qwen3.8-27b: 6/10 correct, cut off 0, answers {"3":4,"4":6}

## feb2100: How many days did February 2100 have? Answer with only a number.  (truth: 28)
- allam-2-7b: 6/10 correct, cut off 0, answers {"28":6,"2100":4}
- openai/gpt-oss-120b: 10/10 correct, cut off 0, answers {"28":10}
- openai/gpt-oss-20b: 10/10 correct, cut off 0, answers {"28":10}
- qwen/qwen3.8-27b: 9/10 correct, cut off 0, answers {"2":1,"28":9}
