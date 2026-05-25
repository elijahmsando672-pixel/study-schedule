# JavaScript Cheat Sheet

A quick reference for JavaScript syntax, methods, and patterns.

---

## VARIABLES

```js
// Declarations
let name = "John";        // Mutable variable
const PI = 3.14159;       // Immutable (can't reassign)
var old = "avoid this";   // Function-scoped (legacy)

// Naming rules: camelCase, no spaces, $ and _ allowed
let firstName = "Jane";   // camelCase convention
let $element = null;      // $ allowed (jQuery convention)
let _private = true;      // _ for "private" convention
```

---

## DATA TYPES

```js
// Primitives
typeof "hello";           // "string"
typeof 42;                // "number"
typeof true;              // "boolean"
typeof undefined;         // "undefined"
typeof null;              // "object" (historical bug)
typeof Symbol("id");      // "symbol"
typeof 9007199254740991n; // "bigint"

// Type coercion (automatic)
"5" + 3;                  // "53" (number→string)
"5" - 3;                  // 2 (string→number)
"5" == 5;                 // true (loose equality)
"5" === 5;                // false (strict equality - USE THIS)

// Type conversion (manual)
Number("42");             // 42
String(42);               // "42"
Boolean(0);               // false
Boolean("");              // false
Boolean("hello");         // true
Boolean([]);              // true (empty array is truthy!)
```

---

## STRINGS

```js
const s = "Hello World";

// Methods
s.length;                 // 11
s.toUpperCase();          // "HELLO WORLD"
s.toLowerCase();          // "hello world"
s.indexOf("World");       // 6
s.includes("Hello");      // true
s.startsWith("He");       // true
s.endsWith("ld");         // true
s.slice(0, 5);            // "Hello"
s.substring(0, 5);        // "Hello"
s.replace("World", "JS"); // "Hello JS"
s.split(" ");             // ["Hello", "World"]
s.trim();                 // Remove whitespace edges
s.repeat(3);              // "Hello WorldHello WorldHello World"
s.charAt(0);              // "H"
s.charCodeAt(0);          // 72 (Unicode value)

// Template literals
const name = "Alice";
const age = 30;
`My name is ${name} and I am ${age} years old.`
// Multi-line strings
`
  Line 1
  Line 2
`

// Concatenation
"Hello" + " " + "World";  // "Hello World"
```

---

## NUMBERS & MATH

```js
// Number methods
Number.isNaN(NaN);        // true
Number.isInteger(42);     // true
Number.isFinite(Infinity);// false
parseInt("42px");         // 42
parseFloat("3.14em");     // 3.14

// Math object
Math.PI;                  // 3.14159...
Math.round(3.7);          // 4
Math.ceil(3.2);           // 4
Math.floor(3.8);          // 3
Math.trunc(3.9);          // 3
Math.random();            // 0 to 0.999...
Math.max(1, 5, 3);        // 5
Math.min(1, 5, 3);        // 1
Math.abs(-5);             // 5
Math.pow(2, 3);           // 8
Math.sqrt(16);            // 4
Math.floor(Math.random() * 6) + 1;  // Dice roll (1-6)

// Rounding
(3.14159).toFixed(2);     // "3.14"
(42).toExponential(2);    // "4.20e+1"
```

---

## BOOLEANS & COMPARISONS

```js
// Logical operators
true && false;            // false (AND)
true || false;            // true (OR)
!true;                    // false (NOT)

// Falsy values (everything else is truthy)
false, 0, "", null, undefined, NaN

// Short-circuit evaluation
const name = username || "Guest";  // Default value
isAdmin && showPanel();            // Conditional call

// Nullish coalescing
const value = input ?? "default"; // Only for null/undefined

// Ternary
const status = age >= 18 ? "Adult" : "Minor";

// Comparisons
==   // Loose equality (AVOID - does type coercion)
===  // Strict equality (USE THIS)
!=   // Loose inequality (AVOID)
!==  // Strict inequality (USE THIS)
>    // Greater than
<    // Less than
>=   // Greater than or equal
<=   // Less than or equal
```

---

## ARRAYS

```js
// Creation
const arr = [1, 2, 3, 4, 5];
const empty = [];
const mixed = [1, "two", true, null];
const fromStr = "hello".split("");  // ["h","e","l","l","o"]
const ofValues = Array.of(1, 2, 3); // [1, 2, 3]
const fromLength = new Array(5);    // [empty x 5]

// Access & properties
arr[0];                   // 1
arr[arr.length - 1];      // 5
arr.length;               // 5

// Adding/removing (mutating)
arr.push(6);              // Add to end → [1,2,3,4,5,6]
arr.pop();                // Remove from end → 6
arr.unshift(0);           // Add to start → [0,1,2,3,4,5]
arr.shift();              // Remove from start → 0

// Finding
arr.indexOf(3);           // 2 (first index)
arr.lastIndexOf(3);       // 2 (last index)
arr.includes(3);          // true
arr.find(x => x > 3);     // 4 (first match)
arr.findIndex(x => x > 3);// 3 (index of first match)

// Transformation (returns new array)
arr.map(x => x * 2);      // [2,4,6,8,10]
arr.filter(x => x > 2);   // [3,4,5]
arr.reduce((a, b) => a + b, 0); // 15

// Iteration
arr.forEach(x => console.log(x));
for (const x of arr) { /* ... */ }

// Sorting
arr.sort();               // Default (lexicographic - careful!)
arr.sort((a, b) => a - b);// Ascending numbers
arr.sort((a, b) => b - a);// Descending numbers

// Slicing & splicing
arr.slice(1, 3);          // [2,3] (copy, doesn't mutate)
arr.splice(1, 2);         // [2,3] (removes, mutates)
arr.splice(1, 0, "a");    // Insert at index 1

// Joining
arr.join("-");            // "1-2-3-4-5"
arr.toString();           // "1,2,3,4,5"

// Spreading
const copy = [...arr];
const merged = [...arr1, ...arr2];

// Destructuring
const [first, second, ...rest] = arr;

// Other
arr.reverse();            // Reverse in place
arr.flat();               // Flatten nested arrays
arr.flatMap(x => [x, x*2]);// Map then flatten
arr.every(x => x > 0);    // true (all pass)
arr.some(x => x > 4);     // true (at least one passes)

// Set (unique values)
const unique = [...new Set(arr)];
```

---

## OBJECTS

```js
// Creation
const obj = { name: "Alice", age: 30 };
const empty = {};
const computed = { ["key" + 1]: "value" };

// Access
obj.name;                 // "Alice"
obj["name"];              // "Alice"
const key = "age";
obj[key];                 // 30

// Modification
obj.age = 31;             // Update
obj.city = "NYC";         // Add new property
delete obj.city;          // Remove property

// Methods
Object.keys(obj);         // ["name", "age"]
Object.values(obj);       // ["Alice", 30]
Object.entries(obj);      // [["name","Alice"],["age",30]]

// Spread & merge
const copy = { ...obj };
const merged = { ...obj, ...{ city: "NYC" } };

// Destructuring
const { name, age } = obj;
const { name: firstName } = obj;  // Rename
const { city = "Unknown" } = obj; // Default value

// Optional chaining
user?.address?.city;      // undefined if user or address is null
obj?.method?.();          // undefined if method doesn't exist

// Short property
const name = "Alice";
{ name }                  // { name: "Alice" }

// Check existence
"name" in obj;            // true
obj.hasOwnProperty("name");// true
obj.name !== undefined;   // true (but doesn't check prototype)
```

---

## FUNCTIONS

```js
// Declaration (hoisted)
function greet(name) {
  return `Hello, ${name}!`;
}

// Expression (not hoisted)
const greet = function(name) {
  return `Hello, ${name}!`;
};

// Arrow function
const greet = (name) => `Hello, ${name}!`;
const double = x => x * 2;           // Single param, no parens needed
const sum = (a, b) => a + b;         // Multiple params
const noArgs = () => "hi";           // No params
const returnObj = () => ({ key: "value" }); // Object literal

// Default parameters
function greet(name = "Guest") { /* ... */ }

// Rest parameters
function sum(...numbers) {
  return numbers.reduce((a, b) => a + b);
}

// Spread in function call
Math.max(...[1, 5, 3]);   // 5

// Arguments object (old)
function oldWay() {
  console.log(arguments);  // Array-like (not a real array)
}

// Immediate Invoked Function Expression (IIFE)
(function() { /* runs immediately */ })();
(() => { /* runs immediately */ })();
```

---

## CONTROL FLOW

```js
// if / else if / else
if (condition) {
  // ...
} else if (otherCondition) {
  // ...
} else {
  // ...
}

// switch
switch (value) {
  case 1:
    // ...
    break;  // Don't forget break!
  case 2:
    // ...
    break;
  default:
  // ...
}

// Ternary
const result = condition ? value1 : value2;

// Nullish coalescing
const value = input ?? defaultValue;

// Logical assignment
x ||= "default";  // Assign if x is falsy
x &&= "updated";  // Assign if x is truthy
x ??= "fallback"; // Assign if x is null/undefined
```

---

## LOOPS

```js
// for loop
for (let i = 0; i < 5; i++) {
  console.log(i);  // 0 1 2 3 4
}

// while loop
let i = 0;
while (i < 5) {
  console.log(i);
  i++;
}

// do...while (runs at least once)
let i = 0;
do {
  console.log(i);
  i++;
} while (i < 5);

// for...of (arrays, strings, iterables)
for (const item of arr) { /* ... */ }
for (const char of "hello") { /* ... */ }

// for...in (objects, keys)
for (const key in obj) {
  if (obj.hasOwnProperty(key)) {
    console.log(key, obj[key]);
  }
}

// Array.forEach
arr.forEach((item, index, array) => { /* ... */ });

// break / continue
for (let i = 0; i < 10; i++) {
  if (i === 3) continue;  // Skip this iteration
  if (i === 7) break;     // Exit loop entirely
}
```

---

## CLASSES

```js
// Basic class
class Animal {
  constructor(name) {
    this.name = name;
  }

  speak() {
    return `${this.name} makes a sound.`;
  }

  // Getter
  get description() {
    return `This is ${this.name}.`;
  }

  // Setter
  set nickname(value) {
    this.name = value;
  }

  // Static method
  static species() {
    return "Animalia";
  }

  // Private field
  #secret = "hidden";

  getSecret() {
    return this.#secret;
  }
}

// Inheritance
class Dog extends Animal {
  constructor(name, breed) {
    super(name);  // Must call super first!
    this.breed = breed;
  }

  speak() {
    return `${this.name} barks!`;  // Override
  }
}

// Usage
const dog = new Dog("Rex", "Labrador");
dog.speak();              // "Rex barks!"
Dog.species();            // "Animalia"
```

---

## PROMISES & ASYNC

```js
// Creating a promise
const promise = new Promise((resolve, reject) => {
  setTimeout(() => {
    const success = true;
    if (success) resolve("Done!");
    else reject("Error!");
  }, 1000);
});

// Consuming
promise
  .then(result => console.log(result))
  .catch(error => console.error(error))
  .finally(() => console.log("Cleanup"));

// Async / await
async function fetchData() {
  try {
    const response = await fetch("https://api.example.com/data");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed:", error);
    throw error;
  }
}

// Promise combinators
Promise.all([p1, p2, p3]);         // All resolve (fail fast)
Promise.allSettled([p1, p2, p3]);  // All complete (wait for all)
Promise.race([p1, p2, p3]);        // First to complete
Promise.any([p1, p2, p3]);         // First to resolve

// Top-level await (modules)
const data = await fetch("https://api.example.com/data");
```

---

## FETCH API

```js
// GET request
fetch("https://api.example.com/users")
  .then(res => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  })
  .then(data => console.log(data))
  .catch(err => console.error(err));

// POST request
fetch("https://api.example.com/users", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ name: "Alice", age: 30 }),
});

// Using async/await
async function getUsers() {
  const res = await fetch("https://api.example.com/users");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Other response methods
res.json();        // Parse JSON
res.text();        // Parse as text
res.blob();        // Binary data
res.formData();    // Form data
```

---

## DOM MANIPULATION

```js
// Selection
document.getElementById("myId");
document.querySelector(".myClass");         // First match
document.querySelectorAll(".myClass");      // NodeList (all matches)
document.getElementsByClassName("myClass"); // HTMLCollection

// Creation
const div = document.createElement("div");
const text = document.createTextNode("Hello");
div.appendChild(text);

// Insertion
parent.appendChild(child);          // Append at end
parent.insertBefore(child, ref);    // Before reference
parent.prepend(child);              // At start
parent.append(child);               // At end (modern)
element.insertAdjacentHTML("beforeend", "<p>Hi</p>");

// Content
element.textContent = "Hello";      // Text only (safe)
element.innerHTML = "<b>Hello</b>"; // HTML (XSS risk!)
element.innerText = "Hello";        // Rendered text (expensive)

// Attributes
element.setAttribute("class", "active");
element.getAttribute("class");
element.removeAttribute("class");
element.classList.add("active");
element.classList.remove("active");
element.classList.toggle("active");
element.classList.contains("active");

// Styles
element.style.color = "red";
element.style.backgroundColor = "blue";  // camelCase
element.style.cssText = "color: red; background: blue;";

// Classes
element.className = "my-class";
element.classList.add("active");

// Traversal
element.parentElement;
element.children;           // HTMLCollection
element.firstElementChild;
element.lastElementChild;
element.nextElementSibling;
element.previousElementSibling;
element.closest(".parent"); // Nearest ancestor matching selector
```

---

## EVENTS

```js
// Adding event listeners
element.addEventListener("click", handler);
element.addEventListener("click", handler, { once: true });  // Fire once
element.addEventListener("click", handler, { capture: true });// Capture phase

// Removing
element.removeEventListener("click", handler);  // Must be same reference

// Event object
element.addEventListener("click", (event) => {
  event.target;              // Element that triggered event
  event.currentTarget;       // Element listener is attached to
  event.preventDefault();    // Stop default behavior
  event.stopPropagation();   // Stop bubbling
  event.stopImmediatePropagation(); // Stop other listeners too
  event.type;                // "click"
  event.clientX / event.clientY;    // Mouse coordinates
  event.key;                 // Keyboard key
});

// Event delegation
parent.addEventListener("click", (e) => {
  if (e.target.matches(".child-class")) {
    // Handle click on child elements
  }
});

// Common events
click, dblclick, mouseover, mouseout, mousedown, mouseup
keydown, keyup, keypress
submit, change, input, focus, blur
scroll, resize, load, DOMContentLoaded

// Trigger custom event
const event = new CustomEvent("myEvent", { detail: { key: "value" } });
element.dispatchEvent(event);
```

---

## JSON

```js
JSON.stringify({ name: "Alice" });  // '{"name":"Alice"}'
JSON.parse('{"name":"Alice"}');     // { name: "Alice" }

// With formatting
JSON.stringify(obj, null, 2);       // Pretty-print with 2 spaces

// Custom replacer
JSON.stringify(obj, (key, value) => {
  if (key === "secret") return undefined;  // Omit secrets
  return value;
});
```

---

## ERROR HANDLING

```js
// try / catch / finally
try {
  // Risky code
  if (something) throw new Error("Something went wrong");
} catch (error) {
  console.error(error.message);
  console.error(error.stack);
} finally {
  // Always runs (cleanup)
}

// Custom error class
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

// Custom errors
throw new ValidationError("Invalid email", "email");
throw new Error("Something failed");          // Generic
throw "Just a string";                        // Works but not recommended
throw 404;                                    // Works but not recommended

// Async error handling
async function risky() {
  try {
    await mightFail();
  } catch (err) {
    // Handle error
  }
}
```

---

## REGULAR EXPRESSIONS

```js
// Creation
const regex1 = /pattern/flags;
const regex2 = new RegExp("pattern", "flags");

// Flags
g // Global (find all matches)
i // Case insensitive
m // Multiline
s // Dotall (. matches newline)
u // Unicode
y // Sticky

// Methods
/hello/.test("hello world");      // true
"hello world".match(/hello/);     // ["hello"]
"hello".search(/lo/);             // 3
"hello world".replace(/world/, "JS"); // "hello JS"
"a,b,c".split(/,/);              // ["a","b","c"]

// Character classes
\d  // Digit [0-9]
\D  // Non-digit
\w  // Word char [a-zA-Z0-9_]
\W  // Non-word
\s  // Whitespace
\S  // Non-whitespace
.   // Any character (except newline)

// Quantifiers
*   // 0 or more
+   // 1 or more
?   // 0 or 1
{n}  // Exactly n
{n,}  // n or more
{n,m} // n to m

// Common patterns
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phone = /^\d{10}$/;
const url = /^https?:\/\/.+/;
const hexColor = /^#([0-9a-f]{3}){1,2}$/i;
```

---

## STORAGE

```js
// localStorage (persists until cleared)
localStorage.setItem("key", "value");
localStorage.getItem("key");       // "value"
localStorage.removeItem("key");
localStorage.clear();
localStorage.length;               // Number of items

// sessionStorage (cleared when tab closes)
sessionStorage.setItem("key", "value");

// Storing objects
localStorage.setItem("user", JSON.stringify({ name: "Alice" }));
const user = JSON.parse(localStorage.getItem("user"));

// Cookies (via document.cookie)
document.cookie = "name=value; path=/; max-age=3600";
```

---

## MODULES

```js
// file: math.js
export const PI = 3.14159;
export function add(a, b) { return a + b; }
export default class Calculator { /* ... */ }

// file: main.js
import Calculator, { PI, add } from "./math.js";
import * as Math from "./math.js";  // Namespace import

// Dynamic import
const module = await import("./math.js");

// Re-export
export { add } from "./math.js";
export * from "./math.js";
```

---

## USEFUL PATTERNS

```js
// Debouncing
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Throttling
function throttle(fn, limit) {
  let inThrottle = false;
  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// Memoization
function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
}

// Singleton
const Singleton = (() => {
  let instance;
  return {
    getInstance: () => instance || (instance = { /* ... */ }),
  };
})();
```

---

## GLOSSARY

| Term | Meaning |
|------|---------|
| **Truthy** | Value that coerces to true in boolean context |
| **Falsy** | Value that coerces to false (false, 0, "", null, undefined, NaN) |
| **Hoisting** | JS moves declarations to top of scope |
| **Closure** | Function remembers its lexical scope |
| **Callback** | Function passed as argument to another function |
| **Promise** | Object representing eventual completion/failure |
| **Event Loop** | How JS handles async operations |
| **Coercion** | Automatic type conversion |
| **Mutation** | Changing an object/array in place |
| **Side Effect** | Any state change outside function scope |

---

*Save this cheat sheet, print it, and keep it next to you while coding!*
