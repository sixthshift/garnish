# Why the planner compares whole weeks

Suppose the household wants fish on Friday and has one fish recipe. It would also make a good dinner on Monday. If the planner commits to Monday first, it can spend the only fish before it even considers Friday. So Garnish judges complete weeks.

One rule is absolute: **Once a week**, which keeps a dinner from appearing twice in the same week. Garnish prefers any week that keeps it over a week with a higher score. When the collection is too small to fill every night without a second appearance, Garnish compares first how many times each week breaks that rule, and only then the points. A higher score can never buy an extra appearance. Every other rule, including **Not two weeks running**, costs points when broken and can be outweighed.

Garnish keeps a shortlist of the best weeks so the household can ask for another. Once the shortlist is full, Garnish can skip a partial week if even its best possible finish would fall below the last place. The search has a budget so a large collection can't keep the household waiting indefinitely. Once that budget runs out, a better week may still exist. A change to the search must preserve the distinction between finding a good week and proving it is the best.

## How much does Friday matter?

The fish may also be the dinner the household ate last Thursday. Which matters more, fish on Friday or not eating the same dish two weeks running? Both preferences have a cost in points. The household can read those costs, change either one and see the result. Making Friday absolute would take that choice away. A cook who wants to know exactly when the other dish wins can [compare the two totals](../understanding/planning.md#why-did-friday-get-a-fish-eaten-four-days-ago).

The rules describe what matters to this household. The search only needs to compare scores. That separation lets the household introduce a preference without changing how Garnish searches. It also makes the result reproducible. A model would have to explain why it chose a week when the rules already supply the reasons.

A swap asks a narrower question. The other dinners stay put because the household may already have agreed on them. The best replacement for Tuesday can be different from Tuesday in the next best complete week.

## Why a suggestion stays separate

Logging a cook is optional. Garnish counts past planned dinners as eaten so a household that never presses **Made this** still gets variety. This makes the calendar an imperfect record. A dinner cancelled without editing the plan still counts.

If a scheduled run wrote its own suggestion onto the calendar, it could teach the planner that the household ate a whole week it never saw. Only acceptance puts the dinners on the plan. A restore clears the pending suggestion because its recipes belong to the collection that generated it.

## Checking a change

A faster search can look convincing while skipping the winning week. `test/domain/plan/planner/choose.property.test.ts` compares the result with trying every combination on small weeks. For a change to the [rule weights](../reference/plan-and-shop.md#planner), use the [simulator](../reference/plan-and-shop.md#simulator) over several weeks. Look for dishes that never come back and preferences that always lose. Neither problem is obvious from a single good menu.
