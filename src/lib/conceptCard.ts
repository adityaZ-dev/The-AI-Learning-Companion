export const MAX_TURNS = 3 as const;
export const MAX_HINTS = 2 as const;
export const MAX_CLARIFICATIONS = 1 as const;
export const TARGET_VALUE = 31 as const;
export const TARGET_INDEX = 5 as const;

export const PRACTICE_ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56] as const;

export interface TraceIteration {
  iteration: number;
  low: number;
  high: number;
  mid: number;
  arrayMid: number;
  decision: string;
}

export const CONCEPT_CARD = {
  title: "Binary Search",
  learningObjective:
    "By the end of the learning interaction, the learner should be able to explain how Binary Search works on a sorted array, trace the changes to its search boundaries, and identify the position of a target element.",
  learningNotes: {
    whatIsBinarySearch: [
      "Binary Search is an efficient searching algorithm used to find an element in a sorted collection.",
      "Instead of checking every element one by one, it repeatedly divides the search range into two halves.",
    ],
    howItWorks: [
      "1. Initialise low to the first index and high to the last index.",
      "2. Calculate the middle index: mid = floor((low + high) / 2).",
      "3. Compare the middle element with the target:",
      "   • If the middle element equals the target, the element has been found.",
      "   • If the middle element is smaller than the target, continue searching the right half by updating low = mid + 1.",
      "   • If the middle element is greater than the target, continue searching the left half by updating high = mid - 1.",
      "4. Repeat while low <= high.",
      "5. If low > high, the target is not present.",
    ],
    importantPoints: [
      "The input must be sorted in ascending order.",
      "Array indexing starts from zero.",
      "Each iteration eliminates approximately half of the remaining search range.",
      "Time complexity: O(log n).",
      "Auxiliary space for the iterative approach: O(1).",
      "This card assumes that all array elements are distinct.",
    ],
  },
  practiceProblem: {
    array: PRACTICE_ARRAY,
    target: TARGET_VALUE,
    requiredElements: [
      "1. The initial values of low and high.",
      "2. The mid index and corresponding array element in every iteration.",
      "3. How low or high changes after each comparison.",
      "4. The final index at which the target is found.",
      "5. The number of middle elements inspected.",
    ],
  },
  referenceAnswer: {
    iterations: [
      {
        iteration: 1,
        low: 0,
        high: 8,
        mid: 4,
        arrayMid: 23,
        decision: "31 is greater. Set low = 5",
      },
      {
        iteration: 2,
        low: 5,
        high: 8,
        mid: 6,
        arrayMid: 38,
        decision: "31 is smaller. Set high = 5",
      },
      {
        iteration: 3,
        low: 5,
        high: 5,
        mid: 5,
        arrayMid: 31,
        decision: "Target found",
      },
    ] satisfies readonly TraceIteration[],
    finalResult: {
      targetElement: TARGET_VALUE,
      foundAtIndex: TARGET_INDEX,
      middleElementsInspected: 3,
      searchSuccessful: true,
    },
    acceptanceRule:
      "An answer is correct when it gives the mid sequence 4, 6, 5, the correct low/high updates, the final index 5, and 3 middle elements inspected. Equivalent explanations or tables are accepted.",
  },
  evaluationCheckpoints: [
    "Why Binary Search requires sorted input.",
    "How the middle index is calculated.",
    "Why one half of the search range can be discarded.",
    "How low and high are updated.",
    "Why the algorithm terminates when the target is found or the search range becomes invalid.",
  ],
  suggestedHints: {
    hint1:
      "Start by setting low = 0 and high = 8 for the 9-element array. Calculate the first middle index using mid = floor((low + high) / 2), inspect the element at that index, and compare it with the target 31.",
    hint2:
      "After Iteration 1 (mid = 4, array[4] = 23 < 31), the left half is discarded so low updates to mid + 1 = 5 while high remains 8. Calculate the next mid index for low = 5 and high = 8, then trace how the boundaries narrow until 31 is reached.",
  },
} as const;
