const $ = id => document.getElementById(id);

function readNumbers() {
  const raw = $("numbers").value.trim();
  if (!raw) throw new Error("Please enter some numbers.");
  const parts = raw.split(",").map(x => x.trim());
  if (parts.some(x => x === "" || !Number.isFinite(Number(x)))) {
    throw new Error("Enter valid numbers separated by commas, for example: 8, 3, 5, 1.");
  }
  return parts.map(Number);
}

function bubbleSort(input) {
  const a = [...input];
  let comparisons = 0, swaps = 0;
  const steps = [];
  steps.push(`Start: [${a.join(", ")}]`);
  for (let i = 0; i < a.length - 1; i++) {
    let changed = false;
    for (let j = 0; j < a.length - i - 1; j++) {
      comparisons++;
      const before = `${a[j]} and ${a[j + 1]}`;
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swaps++;
        changed = true;
        if (steps.length < 100) steps.push(`Compare ${before}: swap → [${a.join(", ")}]`);
      } else if (steps.length < 100) {
        steps.push(`Compare ${before}: no swap`);
      }
    }
    if (!changed) break;
    if (steps.length < 100) steps.push(`End of pass ${i + 1}: [${a.join(", ")}]`);
  }
  steps.push(`Finished: [${a.join(", ")}]`);
  return { sorted: a, comparisons, swaps, steps };
}

function mergeSort(input) {
  let comparisons = 0, merges = 0;
  const steps = [];
  function sort(a, depth = 0) {
    if (a.length <= 1) return a;
    const mid = Math.floor(a.length / 2);
    const left = sort(a.slice(0, mid), depth + 1);
    const right = sort(a.slice(mid), depth + 1);
    const merged = [];
    let i = 0, j = 0;
    while (i < left.length && j < right.length) {
      comparisons++;
      if (left[i] <= right[j]) merged.push(left[i++]);
      else merged.push(right[j++]);
    }
    while (i < left.length) merged.push(left[i++]);
    while (j < right.length) merged.push(right[j++]);
    merges++;
    if (steps.length < 100) steps.push(`${"  ".repeat(depth)}Merge [${left.join(", ")}] + [${right.join(", ")}] → [${merged.join(", ")}]`);
    return merged;
  }
  steps.push(`Start: [${input.join(", ")}]`);
  const sorted = sort([...input]);
  steps.push(`Finished: [${sorted.join(", ")}]`);
  return { sorted, comparisons, merges, steps };
}

function displaySteps(id, steps) {
  const area = $(id);
  area.replaceChildren();
  steps.forEach(line => {
    const p = document.createElement("p");
    p.textContent = line;
    area.appendChild(p);
  });
  if (steps.length >= 100) {
    const note = document.createElement("p");
    note.textContent = "Some intermediate steps are hidden to keep the display manageable.";
    area.appendChild(note);
  }
}

function run() {
  $("error").textContent = "";
  try {
    const values = readNumbers();
    const bubbleStart = performance.now();
    const bubble = bubbleSort(values);
    const bubbleElapsed = performance.now() - bubbleStart;

    const mergeStart = performance.now();
    const merge = mergeSort(values);
    const mergeElapsed = performance.now() - mergeStart;

    $("bubbleTime").textContent = `${bubbleElapsed.toFixed(4)} ms`;
    $("bubbleComparisons").textContent = bubble.comparisons;
    $("bubbleSwaps").textContent = bubble.swaps;
    $("bubbleOutput").textContent = bubble.sorted.join(", ");
    displaySteps("bubbleSteps", bubble.steps);

    $("mergeTime").textContent = `${mergeElapsed.toFixed(4)} ms`;
    $("mergeComparisons").textContent = merge.comparisons;
    $("mergeMerges").textContent = merge.merges;
    $("mergeOutput").textContent = merge.sorted.join(", ");
    displaySteps("mergeSteps", merge.steps);

    const same = JSON.stringify(bubble.sorted) === JSON.stringify(merge.sorted);
    $("summary").textContent = same
      ? `Both algorithms produced the same sorted list: ${bubble.sorted.join(", ")}. Bubble Sort made ${bubble.comparisons} comparisons; Merge Sort made ${merge.comparisons}. Measured times: Bubble ${bubbleElapsed.toFixed(4)} ms, Merge ${mergeElapsed.toFixed(4)} ms.`
      : "The algorithms did not produce matching results. Please check the input.";
  } catch (error) {
    $("error").textContent = error.message;
  }
}

$("runBtn").addEventListener("click", run);
$("randomBtn").addEventListener("click", () => {
  const values = Array.from({length: 8}, () => Math.floor(Math.random() * 90) + 10);
  $("numbers").value = values.join(", ");
  $("error").textContent = "";
});
$("resetBtn").addEventListener("click", () => {
  $("numbers").value = "";
  $("error").textContent = "";
  ["bubbleTime","bubbleComparisons","bubbleSwaps","bubbleOutput","mergeTime","mergeComparisons","mergeMerges","mergeOutput"].forEach(id => $(id).textContent = "—");
  $("bubbleSteps").textContent = "Run the algorithms to see the steps.";
  $("mergeSteps").textContent = "Run the algorithms to see the steps.";
  $("summary").textContent = "Run both algorithms to compare their results.";
});
