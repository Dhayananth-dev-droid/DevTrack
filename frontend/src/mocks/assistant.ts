export interface AssistantGuide {
  id: string
  trigger: string
  reply: string
}

const GENERIC_GUIDES: Record<string, AssistantGuide[]> = {
  default: [
    {
      id: 'nudge-1',
      trigger: 'Give me a nudge',
      reply:
        'Before touching the editor, say the goal in one sentence. Then say what you are allowed to remember as you scan the input. That second part usually hints at the data structure.',
    },
    {
      id: 'nudge-2',
      trigger: 'Another nudge',
      reply:
        'Test your idea on the smallest input that could break it: an empty input, one item, or two equal items. If your plan handles that without a special case, you are close.',
    },
    {
      id: 'question-1',
      trigger: 'Ask me a guiding question',
      reply:
        'What would you do by hand if the input were written on paper? Which fact would you keep pointing at with your finger?',
    },
    {
      id: 'question-2',
      trigger: 'Help me check my thinking',
      reply:
        'Explain your current approach in two sentences, including the exact moment your algorithm decides to return an answer. If you cannot name that moment, that is the next thing to investigate.',
    },
    {
      id: 'error-1',
      trigger: 'Help me read an error',
      reply:
        'For a wrong answer, compare expected and actual output on the smallest failing example. For a runtime error, find the line in the traceback and ask which variable was not what you expected. What does your error say so far?',
    },
  ],
  'trace-the-call-stack': [
    {
      id: 'nudge-1',
      trigger: 'Give me a nudge',
      reply:
        'Before tracing any calls, write down the answer for the smallest possible input. What must the function return when there is nothing left to add?',
    },
    {
      id: 'nudge-2',
      trigger: 'Another nudge',
      reply:
        'Suppose a friend already solved the problem for n − 1. What single operation turns their answer into the answer for n? Now check how your function gets smaller on every call.',
    },
    {
      id: 'question-1',
      trigger: 'Ask me a guiding question',
      reply:
        'What is the difference between “the recursion stops” and “the recursion stops with the right value”? Can you give an example where your code satisfies the first but not the second?',
    },
    {
      id: 'question-2',
      trigger: 'Help me check my thinking',
      reply:
        'Trace your function by hand for n = 2. Write each call and the value it returns. Which line produces the final number?',
    },
    {
      id: 'error-1',
      trigger: 'Help me read an error',
      reply:
        'If you see “maximum recursion depth exceeded” or “RecursionError”, the call chain is not reaching a base case. Which input should stop the calls, and what does your code actually do for that input?',
    },
  ],
  'first-duplicate-isbn': [
    {
      id: 'nudge-1',
      trigger: 'Give me a nudge',
      reply:
        'You walk the list from left to right. At each ISBN, what single yes-or-no question would tell you to stop immediately?',
    },
    {
      id: 'nudge-2',
      trigger: 'Another nudge',
      reply:
        'If you checked for duplicates only after looking at the whole list, which information about “first” would you lose? What structure lets you ask the question as you go?',
    },
    {
      id: 'question-1',
      trigger: 'Ask me a guiding question',
      reply:
        'In [A, B, A, B], which ISBN should you return and why? Now imagine the list has 200,000 entries. What operation must stay fast for every entry?',
    },
    {
      id: 'question-2',
      trigger: 'Help me check my thinking',
      reply:
        'What should your function return when every ISBN is unique? Does your current plan reach that answer without a special-case loop afterward?',
    },
    {
      id: 'error-1',
      trigger: 'Help me read an error',
      reply:
        'For a wrong answer, find the smallest list where your output differs from the expected output. Does your code return the first repeated value, or the most frequent one? Read the objective again and compare.',
    },
  ],
}

export function getAssistantOpening(problemSlug: string): string {
  const specific: Record<string, string> = {
    'trace-the-call-stack':
      'I am here to help you reason through the call stack. I will not hand you the full solution. Tell me what you think the base case should return for n = 0.',
    'first-duplicate-isbn':
      'Let us think about the inventory scan together. Start by describing what you would remember after reading the first three ISBNs. What would make you stop?',
    'longest-unique-window':
      'Let us reason about the window together. If the current window is “abc” and the next character is “a”, what should the window become?',
    'pair-sum-three-ways':
      'Let us compare approaches. For the current price x, what other price would complete the pair? How could you check whether it appeared earlier?',
  }
  return (
    specific[problemSlug] ??
    'I am here to help you think this through. I will ask questions and offer hints, but I will not give you a full solution. What have you tried so far?'
  )
}

export function getAssistantGuides(problemSlug: string): AssistantGuide[] {
  return GENERIC_GUIDES[problemSlug] ?? GENERIC_GUIDES.default
}

export function getGenericFollowUp(): string {
  return 'Stay with that thought. What is the smallest example you can test by hand right now? Write down what your current idea would do, then compare it with what should happen.'
}
