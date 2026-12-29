// A short sample of each step on the Python Fundamentals page. Each one runs by itself, exactly as shown,
// and tests/python.test.tsx checks that it prints what is under it.
export const STAGES = [
  {
    title: "Make a program decide",
    text: "Values, variables and one question: did I stay under budget?",
    code: `budget = 120
spent = 118

if spent <= budget:
    print("Under budget")
else:
    print("Over budget")`,
    out: "Under budget",
  },
  {
    title: "Work with several items",
    text: "Lists, loops, dictionaries and functions, so it handles a whole list of purchases.",
    code: `costs = {"Food": 61,
         "Transport": 48,
         "Supplies": 9}

for item in costs:
    print(item, costs[item])`,
    out: "Food 61\nTransport 48\nSupplies 9",
  },
  {
    title: "Build and test your expense report",
    text: "Total it, group it, find the biggest expense. Then try to break it with an empty list.",
    code: `def report(costs, budget):
    total = sum(costs.values())
    print("Total:", total)
    print("Left:", budget - total)

costs = {"Food": 61,
         "Transport": 48,
         "Supplies": 9}

report(costs, 120)
report({}, 120)`,
    out: "Total: 118\nLeft: 2\nTotal: 0\nLeft: 120",
  },
  {
    title: "Ask an AI, then check it",
    text: "After you submit your project, the closing part has you ask a free AI chatbot to change a small practice program, test what it gave you, fix it, and explain how it works.",
    code: `gas = {"Monday": 40, "Thursday": 25}

# You asked for the biggest fill-up.
# The AI wrote this:
print(max(gas))

# You checked, and fixed it:
print(max(gas, key=gas.get))`,
    out: "Thursday\nMonday",
  },
] as const
