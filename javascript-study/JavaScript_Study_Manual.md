# JavaScript Study Manual

## Complete 4-Level Guide from Beginner to Professional

---

# LEVEL 1: GOOD

## 1.1 JavaScript Basics

### What is JavaScript?
JavaScript is a lightweight, interpreted programming language that runs in browsers and on servers (Node.js). It makes web pages interactive.

### Your First Code

```js
// This is a comment - JavaScript ignores it
console.log("Hello, World!");  // Outputs to browser console
console.log(42);               // Numbers work too
console.log(true);             // Booleans too
```

**Try it:** Open browser console (F12) and type each example.

### Variables - Storing Data

```js
// let - can be changed
let name = "Alice";
name = "Bob";  // Works fine
console.log(name);  // "Bob"

// const - cannot be changed (constant)
const PI = 3.14159;
// PI = 3;  // ERROR! Can't reassign a constant

// var - old way, avoid using
var oldSchool = "don't use this";
```

**Naming rules:**
- Letters, digits, $, and _ allowed
- Can't start with a digit
- Use camelCase convention: `myFirstName`
- Case-sensitive: `name` ≠ `Name`

### Data Types - Different Kinds of Values

```js
// String - text
let greeting = "Hello";
let name = 'Alice';
let message = `Hi, ${name}!`;  // Template literal (fancy string)

// Number - integers and decimals
let age = 25;
let price = 19.99;
let negative = -5;

// Boolean - true or false
let isStudent = true;
let hasGraduated = false;

// Undefined - variable declared but not assigned
let future;  // undefined

// Null - intentional "nothing"
let result = null;

// Check types
typeof "hello";   // "string"
typeof 42;        // "number"
typeof true;      // "boolean"
typeof undefined; // "undefined"
typeof null;      // "object" (this is a famous JS bug!)
```

### Operators - Doing Things with Values

```js
// Arithmetic
10 + 5;    // 15  (addition)
10 - 5;    // 5   (subtraction)
10 * 5;    // 50  (multiplication)
10 / 5;    // 2   (division)
10 % 3;    // 1   (modulo/remainder)
2 ** 3;    // 8   (exponent/power)

// Assignment
let x = 10;
x += 5;    // x = 15 (same as x = x + 5)
x -= 3;    // x = 12
x *= 2;    // x = 24
x /= 4;    // x = 6

// Increment/Decrement
let count = 0;
count++;   // count = 1 (post-increment)
++count;   // count = 2 (pre-increment)
count--;   // count = 1

// String concatenation
"Hello" + " " + "World";  // "Hello World"

// Template literals
`My name is ${name} and I am ${age} years old.`
```

**Exercise:** Create a variable for your name, age, and favorite color. Log them all in one sentence using a template literal.

---

## 1.2 Control Flow

### if / else if / else - Making Decisions

```js
const age = 18;

if (age >= 18) {
  console.log("You are an adult.");
} else {
  console.log("You are a minor.");
}

// Multiple conditions
const score = 85;
if (score >= 90) {
  console.log("Grade: A");
} else if (score >= 80) {
  console.log("Grade: B");
} else if (score >= 70) {
  console.log("Grade: C");
} else {
  console.log("Grade: F");
}

// Nested conditions
const isLoggedIn = true;
const isAdmin = false;
if (isLoggedIn) {
  if (isAdmin) {
    console.log("Welcome, admin!");
  } else {
    console.log("Welcome, user!");
  }
}
```

### Comparison Operators

```js
5 === 5;   // true  (strict equal - same value AND type)
5 === "5"; // false (different types)
5 == "5";  // true  (loose equal - AVOID THIS)
5 !== 6;   // true  (strict not equal)
5 > 3;     // true
5 < 3;     // false
5 >= 5;    // true
5 <= 4;    // false
```

**Golden rule:** Always use `===` and `!==`. Never use `==` or `!=`.

### Logical Operators

```js
// AND (&&) - both must be true
true && true;    // true
true && false;   // false

// OR (||) - at least one must be true
true || false;   // true
false || false;  // false

// NOT (!) - reverses the truth
!true;           // false
!false;          // true

// Real example
const age = 20;
const hasLicense = true;
if (age >= 18 && hasLicense) {
  console.log("You can drive!");
}

// Short-circuit with ||
const username = null;
const displayName = username || "Guest";  // "Guest" (default value)
```

### Truthy and Falsy

```js
// Falsy values (act like false)
false
0
"" (empty string)
null
undefined
NaN

// Everything else is truthy
"hello"    // truthy
42         // truthy
[]         // truthy (empty array!)
{}         // truthy (empty object!)
```

### Switch Statement

```js
const day = 3;
let dayName;

switch (day) {
  case 1:
    dayName = "Monday";
    break;
  case 2:
    dayName = "Tuesday";
    break;
  case 3:
    dayName = "Wednesday";
    break;
  case 4:
    dayName = "Thursday";
    break;
  case 5:
    dayName = "Friday";
    break;
  default:
    dayName = "Weekend";
}

console.log(dayName);  // "Wednesday"
```

**Always include `break`** unless you intentionally want fall-through.

### Ternary Operator

```js
// condition ? value_if_true : value_if_false
const age = 20;
const status = age >= 18 ? "Adult" : "Minor";
console.log(status);  // "Adult"

// Can chain (but don't overdo it)
const score = 85;
const grade = score >= 90 ? "A" : score >= 80 ? "B" : "C";
```

---

## 1.3 Arrays

### Creating and Accessing Arrays

```js
// Array creation
const fruits = ["apple", "banana", "orange"];
const numbers = [1, 2, 3, 4, 5];
const mixed = ["hello", 42, true, null];
const empty = [];

// Access by index (starts at 0)
fruits[0];    // "apple"
fruits[1];    // "banana"
fruits[2];    // "orange"
fruits[3];    // undefined (doesn't exist)

// Length
fruits.length;  // 3

// Last element
fruits[fruits.length - 1];  // "orange"

// Modify
fruits[1] = "grape";  // ["apple", "grape", "orange"]
```

### Array Methods

```js
const arr = [1, 2, 3];

// Add/Remove at end
arr.push(4);        // [1, 2, 3, 4] - add to end
arr.pop();          // [1, 2, 3]    - remove from end

// Add/Remove at beginning
arr.unshift(0);     // [0, 1, 2, 3] - add to start
arr.shift();        // [1, 2, 3]    - remove from start

// Find index
arr.indexOf(2);     // 1
arr.includes(2);    // true
```

### Looping Through Arrays

```js
const fruits = ["apple", "banana", "orange"];

// for loop (traditional)
for (let i = 0; i < fruits.length; i++) {
  console.log(fruits[i]);
}

// for...of (modern, simpler)
for (const fruit of fruits) {
  console.log(fruit);
}

// forEach method
fruits.forEach(function(fruit) {
  console.log(fruit);
});

// forEach with arrow function
fruits.forEach(fruit => console.log(fruit));
```

**Mini-Exercise:** Create an array of 5 numbers. Use a loop to calculate and log their sum.

---

## 1.4 Loops

### For Loop

```js
// Structure: for (init; condition; increment)
for (let i = 0; i < 5; i++) {
  console.log(i);  // 0, 1, 2, 3, 4
}

// Count down
for (let i = 5; i > 0; i--) {
  console.log(i);  // 5, 4, 3, 2, 1
}

// Step by 2
for (let i = 0; i < 10; i += 2) {
  console.log(i);  // 0, 2, 4, 6, 8
}
```

### While Loop

```js
// Runs while condition is true
let i = 0;
while (i < 5) {
  console.log(i);
  i++;
}

// Careful: infinite loop if condition never becomes false
// while (true) { /* forever */ }
```

### Do...While Loop

```js
// Always runs at least once
let i = 0;
do {
  console.log(i);
  i++;
} while (i < 5);
```

### Break and Continue

```js
// break - exit the loop
for (let i = 0; i < 10; i++) {
  if (i === 5) break;
  console.log(i);  // 0, 1, 2, 3, 4
}

// continue - skip to next iteration
for (let i = 0; i < 5; i++) {
  if (i === 2) continue;
  console.log(i);  // 0, 1, 3, 4
}
```

### Nested Loops

```js
for (let i = 1; i <= 3; i++) {
  for (let j = 1; j <= 3; j++) {
    console.log(`(${i}, ${j})`);
  }
}
// Prints: (1,1) (1,2) (1,3) (2,1) (2,2) (2,3) (3,1) (3,2) (3,3)
```

---

## 1.5 Functions

### Defining and Calling Functions

```js
// Function declaration (hoisted - can call before definition)
function greet() {
  console.log("Hello!");
}
greet();  // "Hello!"

// With parameters
function greet(name) {
  console.log(`Hello, ${name}!`);
}
greet("Alice");  // "Hello, Alice!"

// With return value
function add(a, b) {
  return a + b;
}
const sum = add(3, 4);  // 7
console.log(sum);

// Function without return returns undefined
function doNothing() {}
console.log(doNothing());  // undefined
```

### Parameters and Arguments

```js
// Multiple parameters
function fullName(first, last) {
  return `${first} ${last}`;
}
fullName("John", "Doe");  // "John Doe"

// Default parameters
function greet(name = "Guest") {
  return `Hello, ${name}!`;
}
greet("Alice");  // "Hello, Alice!"
greet();         // "Hello, Guest!"
```

### Function Expressions

```js
// Function stored in variable
const double = function(x) {
  return x * 2;
};
console.log(double(5));  // 10
```

### Arrow Functions (Modern)

```js
// Arrow function syntax
const double = (x) => {
  return x * 2;
};

// Shorter: single expression, implicit return
const double = x => x * 2;

// No parameters
const sayHi = () => "Hi!";

// Multiple parameters
const add = (a, b) => a + b;

// Function vs Arrow: 'this' binding differs (see Level 3)
```

### Scope - Where Variables Live

```js
// Global scope - accessible everywhere
const globalVar = "I'm global";

function myFunction() {
  // Local scope - only inside this function
  const localVar = "I'm local";
  console.log(globalVar);  // Works
  console.log(localVar);   // Works
}

console.log(globalVar);  // Works
// console.log(localVar);  // ERROR: not defined

// Block scope (let/const are block-scoped)
if (true) {
  let blockVar = "I'm block-scoped";
  const alsoBlock = "Me too";
  var notBlockScoped = "I leak out!";  // var ignores blocks
}
// console.log(blockVar);  // ERROR
// console.log(alsoBlock);  // ERROR
console.log(notBlockScoped);  // Works (unfortunately)
```

---

## 1.6 Mini-Project: Number Guessing Game

```js
// Number Guessing Game
const secretNumber = Math.floor(Math.random() * 10) + 1;
let attempts = 0;
let guess = null;

console.log("I'm thinking of a number between 1 and 10.");

while (guess !== secretNumber) {
  guess = parseInt(prompt("What's your guess?"));
  attempts++;

  if (guess < secretNumber) {
    console.log("Too low! Try again.");
  } else if (guess > secretNumber) {
    console.log("Too high! Try again.");
  } else {
    console.log(`Correct! You got it in ${attempts} attempts.`);
  }
}
```

**Level 1 Complete!** You now know: variables, data types, operators, control flow, arrays, loops, and functions. You can write basic JavaScript programs.

---

# LEVEL 2: SIMPLE

## 2.1 Objects

### Creating and Using Objects

```js
// Object literal - collection of key-value pairs
const person = {
  name: "Alice",
  age: 30,
  city: "New York",
  isStudent: false
};

// Accessing properties
person.name;          // "Alice" (dot notation)
person["name"];       // "Alice" (bracket notation - for dynamic keys)
const key = "age";
person[key];          // 30 (dynamic key)

// Adding/updating properties
person.job = "Engineer";    // Add new
person.age = 31;            // Update existing

// Deleting properties
delete person.city;

// Methods (functions in objects)
const person = {
  name: "Alice",
  greet() {               // Shorthand method syntax
    return `Hi, I'm ${this.name}`;
  }
};
person.greet();  // "Hi, I'm Alice"
```

### The `this` Keyword

```js
const user = {
  name: "Bob",
  sayName() {
    console.log(this.name);  // "this" refers to the object
  }
};
user.sayName();  // "Bob"

// Arrow functions DON'T have their own 'this'
const user = {
  name: "Bob",
  sayName: () => {
    console.log(this.name);  // "this" is from outer scope (not user!)
  }
};
user.sayName();  // undefined (in browser, or window.name)
```

### Object Methods

```js
const obj = { a: 1, b: 2, c: 3 };

// Get keys, values, entries
Object.keys(obj);     // ["a", "b", "c"]
Object.values(obj);   // [1, 2, 3]
Object.entries(obj);  // [["a", 1], ["b", 2], ["c", 3]]

// Loop through object
for (const key in obj) {
  if (obj.hasOwnProperty(key)) {
    console.log(key, obj[key]);
  }
}

Object.entries(obj).forEach(([key, value]) => {
  console.log(key, value);
});
```

### Object Destructuring

```js
const person = { name: "Alice", age: 30, city: "NYC" };

// Extract properties into variables
const { name, age } = person;
console.log(name);  // "Alice"
console.log(age);   // 30

// Rename
const { name: personName, city: location } = person;
console.log(personName);  // "Alice"

// Default values
const { phone = "N/A" } = person;
console.log(phone);  // "N/A"

// Nested destructuring
const user = { profile: { firstName: "John", lastName: "Doe" } };
const { profile: { firstName } } = user;
console.log(firstName);  // "John"
```

### Spread Operator with Objects

```js
const defaults = { theme: "light", fontSize: 14 };
const userPrefs = { fontSize: 16 };

// Merge (later properties override earlier)
const settings = { ...defaults, ...userPrefs };
// { theme: "light", fontSize: 16 }

// Copy object
const copy = { ...defaults };

// Add properties
const withExtra = { ...defaults, showSidebar: true };
```

---

## 2.2 Classes

### Class Basics

```js
class Animal {
  constructor(name) {
    this.name = name;
  }

  speak() {
    return `${this.name} makes a sound.`;
  }
}

// Usage
const dog = new Animal("Rex");
console.log(dog.name);    // "Rex"
console.log(dog.speak()); // "Rex makes a sound."
```

### Inheritance

```js
class Dog extends Animal {
  constructor(name, breed) {
    super(name);  // Call parent constructor
    this.breed = breed;
  }

  // Override method
  speak() {
    return `${this.name} barks!`;
  }

  // New method
  fetch() {
    return `${this.name} fetches the ball.`;
  }
}

const rex = new Dog("Rex", "Labrador");
console.log(rex.speak()); // "Rex barks!"
console.log(rex.fetch()); // "Rex fetches the ball."
```

### Getters and Setters

```js
class Temperature {
  constructor(celsius) {
    this._celsius = celsius;
  }

  get fahrenheit() {
    return this._celsius * 9 / 5 + 32;
  }

  set fahrenheit(value) {
    this._celsius = (value - 32) * 5 / 9;
  }

  get celsius() {
    return this._celsius;
  }
}

const temp = new Temperature(0);
console.log(temp.fahrenheit); // 32
temp.fahrenheit = 212;
console.log(temp.celsius);    // 100
```

### Static Methods

```js
class MathUtils {
  static add(a, b) {
    return a + b;
  }

  static multiply(a, b) {
    return a * b;
  }
}

console.log(MathUtils.add(3, 4));      // 7
console.log(MathUtils.multiply(3, 4)); // 12
// Static methods are called on the class, not instances
```

### Private Fields

```js
class BankAccount {
  #balance = 0;  // Private field (cannot access outside class)

  deposit(amount) {
    if (amount > 0) {
      this.#balance += amount;
    }
  }

  getBalance() {
    return this.#balance;
  }
}

const account = new BankAccount();
account.deposit(100);
console.log(account.getBalance());  // 100
// console.log(account.#balance);   // ERROR: private field
```

---

## 2.3 Array Methods (The Big Three)

### map() - Transform Every Element

```js
const numbers = [1, 2, 3, 4, 5];

// Double each number
const doubled = numbers.map(n => n * 2);
console.log(doubled);  // [2, 4, 6, 8, 10]

// Extract property from objects
const users = [
  { name: "Alice", age: 30 },
  { name: "Bob", age: 25 },
  { name: "Charlie", age: 35 }
];
const names = users.map(user => user.name);
console.log(names);  // ["Alice", "Bob", "Charlie"]

// map with index
numbers.map((n, index) => `${index}: ${n}`);
```

### filter() - Keep Elements That Pass a Test

```js
const numbers = [1, 2, 3, 4, 5, 6];

// Keep only even numbers
const evens = numbers.filter(n => n % 2 === 0);
console.log(evens);  // [2, 4, 6]

// Filter objects
const adults = users.filter(user => user.age >= 30);
// [{ name: "Alice", age: 30 }, { name: "Charlie", age: 35 }]

// Filter out falsy values
const mixed = [0, "hello", "", null, 42, undefined];
const truthy = mixed.filter(Boolean);
// ["hello", 42]
```

### reduce() - Accumulate to a Single Value

```js
const numbers = [1, 2, 3, 4, 5];

// Sum all numbers
const sum = numbers.reduce((accumulator, current) => {
  return accumulator + current;
}, 0);
console.log(sum);  // 15

// Shorter
const sum = numbers.reduce((a, b) => a + b, 0);

// Find maximum
const max = numbers.reduce((a, b) => a > b ? a : b);

// Group objects by property
const people = [
  { name: "Alice", age: 30 },
  { name: "Bob", age: 25 },
  { name: "Charlie", age: 30 }
];
const grouped = people.reduce((result, person) => {
  (result[person.age] = result[person.age] || []).push(person);
  return result;
}, {});
// { 25: [{...}], 30: [{...}, {...}] }
```

### Chaining Methods

```js
const numbers = [1, 2, 3, 4, 5, 6, 7, 8];

const result = numbers
  .filter(n => n % 2 === 0)     // [2, 4, 6, 8]
  .map(n => n * 3)               // [6, 12, 18, 24]
  .reduce((a, b) => a + b, 0);   // 60

console.log(result);  // 60
```

---

## 2.4 String Methods Deep Dive

```js
const str = "  Hello, JavaScript World!  ";

str.length;              // 26 (includes spaces)
str.trim();              // "Hello, JavaScript World!"
str.toUpperCase();       // "  HELLO, JAVASCRIPT WORLD!  "
str.toLowerCase();       // "  hello, javascript world!  "

// Searching
str.indexOf("JavaScript");  // 8
str.lastIndexOf("o");      // 20
str.includes("World");     // true
str.startsWith("  Hello"); // true
str.endsWith("!  ");       // true
str.search(/world/i);      // 19 (with regex, case-insensitive)

// Extracting
str.slice(2, 7);           // "Hello" (start, end)
str.slice(-7);             // "orld!  " (from end)
str.substring(2, 7);       // "Hello" (no negative)
str.substr(2, 5);          // "Hello" (start, length - legacy)

// Replacing
str.replace("JavaScript", "JS");
// "  Hello, JS World!  "
str.replaceAll("o", "0");
// "  Hell0, JavaScript W0rld!  "

// Splitting
"apple,banana,orange".split(",");
// ["apple", "banana", "orange"]

// Padding
"5".padStart(3, "0");    // "005"
"5".padEnd(3, "*");      // "5**"

// Repeat
"ha ".repeat(3);          // "ha ha ha "
```

---

## 2.5 Template Literals

```js
const name = "Alice";
const age = 30;

// Interpolation
const message = `My name is ${name} and I am ${age} years old.`;

// Expressions
const total = `Total: $${(19.99 * 1.08).toFixed(2)}`;  // "Total: $21.59"

// Multi-line strings
const html = `
  <div>
    <h1>${name}</h1>
    <p>Age: ${age}</p>
  </div>
`;

// Tagged templates (advanced)
function highlight(strings, ...values) {
  return strings.reduce((result, str, i) => {
    return `${result}${str}<strong>${values[i] || ""}</strong>`;
  }, "");
}
const highlighted = highlight`Name: ${name}, Age: ${age}`;
// "Name: <strong>Alice</strong>, Age: <strong>30</strong>"
```

---

## 2.6 Mini-Project: Todo List

```js
class TodoList {
  constructor() {
    this.todos = [];
  }

  add(title) {
    this.todos.push({ id: Date.now(), title, completed: false });
  }

  remove(id) {
    this.todos = this.todos.filter(todo => todo.id !== id);
  }

  toggle(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) todo.completed = !todo.completed;
  }

  getStats() {
    return {
      total: this.todos.length,
      completed: this.todos.filter(t => t.completed).length,
      pending: this.todos.filter(t => !t.completed).length,
    };
  }

  list() {
    this.todos.forEach(t => {
      const status = t.completed ? "[✓]" : "[ ]";
      console.log(`${status} ${t.title}`);
    });
  }
}

// Usage
const myTodos = new TodoList();
myTodos.add("Learn JavaScript");
myTodos.add("Build a project");
myTodos.add("Review daily");
myTodos.toggle(/* id */);
myTodos.list();
console.log(myTodos.getStats());
```

**Level 2 Complete!** You now know: objects, classes, array methods, string methods, destructuring, and template literals.

---

# LEVEL 3: COMPLEX

## 3.1 Promises

### Understanding Promises

A Promise represents a value that might be available now, later, or never.

```js
// Promise states: pending → fulfilled / rejected

// Creating a promise
const myPromise = new Promise((resolve, reject) => {
  const success = true;

  setTimeout(() => {
    if (success) {
      resolve("Operation completed!");
    } else {
      reject("Operation failed!");
    }
  }, 1000);
});

console.log(myPromise);  // Promise { <pending> }

// Consuming a promise
myPromise
  .then(result => {
    console.log(result);  // "Operation completed!" (after 1 second)
  })
  .catch(error => {
    console.error(error); // If rejected
  })
  .finally(() => {
    console.log("Done");  // Always runs
  });
```

### Chaining Promises

```js
fetchUser(1)
  .then(user => fetchPosts(user.id))
  .then(posts => fetchComments(posts[0].id))
  .then(comments => console.log(comments))
  .catch(err => console.error(err));
```

### Promise Combinators

```js
const p1 = fetch("https://api.example.com/users");
const p2 = fetch("https://api.example.com/posts");
const p3 = fetch("https://api.example.com/comments");

// All - wait for ALL to resolve (fails fast)
Promise.all([p1, p2, p3])
  .then(responses => Promise.all(responses.map(r => r.json())))
  .then(data => console.log(data))
  .catch(err => console.error(err));

// All Settled - wait for ALL to complete (never rejects)
Promise.allSettled([p1, p2, p3])
  .then(results => {
    results.forEach(result => {
      if (result.status === "fulfilled") {
        console.log("Success:", result.value);
      } else {
        console.log("Failed:", result.reason);
      }
    });
  });

// Race - first one to complete wins
Promise.race([p1, p2, p3])
  .then(winner => console.log("First:", winner));

// Any - first one to resolve wins
Promise.any([p1, p2, p3])
  .then(winner => console.log("First success:", winner));
```

---

## 3.2 Async / Await

### The Modern Way to Handle Promises

```js
// async function always returns a promise
async function getData() {
  return "data";
}
getData().then(result => console.log(result));  // "data"

// await pauses execution until promise resolves
async function fetchUserData(userId) {
  try {
    const response = await fetch(`https://api.example.com/users/${userId}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const user = await response.json();
    return user;
  } catch (error) {
    console.error("Failed to fetch user:", error);
    throw error;
  }
}

// Usage
async function main() {
  const user = await fetchUserData(1);
  console.log(user);
}
main();
```

### Sequential vs Parallel

```js
// Sequential (one at a time - slower)
async function getSequential() {
  const user = await fetchUser(1);
  const posts = await fetchPosts(user.id);
  return posts;
}

// Parallel (all at once - faster)
async function getParallel() {
  const [user, posts] = await Promise.all([
    fetchUser(1),
    fetchPosts(1)
  ]);
  return { user, posts };
}
```

### Async Patterns

```js
// Async iteration
async function processItems(items) {
  const results = [];
  for (const item of items) {
    const result = await processItem(item);
    results.push(result);
  }
  return results;
}

// Async with map (parallel)
async function processAll(items) {
  return Promise.all(items.map(item => processItem(item)));
}

// Retry pattern
async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      if (i === retries - 1) throw error;
      console.log(`Retrying... (${i + 1}/${retries})`);
    }
  }
}
```

---

## 3.3 Fetch API & Working with Real Data

```js
// GET request
async function getUsers() {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

// POST request
async function createUser(userData) {
  const response = await fetch("https://api.example.com/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });
  return response.json();
}

// Full CRUD example
const api = {
  base: "https://api.example.com",

  async get(endpoint) {
    const res = await fetch(`${this.base}${endpoint}`);
    if (!res.ok) throw new Error(`GET failed: ${res.status}`);
    return res.json();
  },

  async post(endpoint, data) {
    const res = await fetch(`${this.base}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async put(endpoint, data) {
    const res = await fetch(`${this.base}${endpoint}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async delete(endpoint) {
    const res = await fetch(`${this.base}${endpoint}`, {
      method: "DELETE",
    });
    return res.json();
  }
};
```

---

## 3.4 Closures and Scope

### What is a Closure?

A closure is a function that remembers its lexical scope even when executed outside that scope.

```js
function createCounter() {
  let count = 0;  // This variable is "closed over"

  return function() {
    count++;
    return count;
  };
}

const counter = createCounter();
console.log(counter());  // 1
console.log(counter());  // 2
console.log(counter());  // 3

// Each call to createCounter creates a new closure
const counter2 = createCounter();
console.log(counter2());  // 1
```

### Practical Closures

```js
// Private variables
function createBankAccount(initialBalance) {
  let balance = initialBalance;

  return {
    deposit(amount) {
      balance += amount;
      return balance;
    },
    withdraw(amount) {
      if (amount > balance) {
        return "Insufficient funds";
      }
      balance -= amount;
      return balance;
    },
    getBalance() {
      return balance;
    }
  };
}

const account = createBankAccount(100);
console.log(account.deposit(50));   // 150
console.log(account.withdraw(30));  // 120
console.log(account.getBalance());  // 120
// console.log(account.balance);    // undefined (private!)
```

### Closure in Loops

```js
// The classic closure problem
for (var i = 1; i <= 3; i++) {
  setTimeout(() => console.log(i), i * 1000);
}
// Prints: 4, 4, 4 (not 1, 2, 3!)

// Solution 1: Use let (block scope)
for (let i = 1; i <= 3; i++) {
  setTimeout(() => console.log(i), i * 1000);
}
// Prints: 1, 2, 3

// Solution 2: IIFE closure
for (var i = 1; i <= 3; i++) {
  ((j) => {
    setTimeout(() => console.log(j), j * 1000);
  })(i);
}
// Prints: 1, 2, 3
```

---

## 3.5 Error Handling

```js
// Try/Catch/Finally
try {
  // Code that might throw
  const result = riskyOperation();
  console.log(result);
} catch (error) {
  // Handle the error
  console.error("Something went wrong:", error.message);
} finally {
  // Always runs (cleanup)
  console.log("Operation attempted");
}
```

### Custom Errors

```js
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

class NetworkError extends Error {
  constructor(statusCode) {
    super(`HTTP Error: ${statusCode}`);
    this.name = "NetworkError";
    this.statusCode = statusCode;
  }
}

// Usage
function validateUser(user) {
  if (!user.email) {
    throw new ValidationError("Email is required", "email");
  }
  if (!user.name) {
    throw new ValidationError("Name is required", "name");
  }
}

// Handling specific errors
try {
  validateUser({ email: "" });
} catch (error) {
  if (error instanceof ValidationError) {
    console.log(`Validation failed for ${error.field}: ${error.message}`);
  } else if (error instanceof NetworkError) {
    console.log(`Network error: ${error.statusCode}`);
  } else {
    console.log("Unknown error:", error);
  }
}
```

### Error Handling Patterns

```js
// Wrapping async errors
function wrapAsync(fn) {
  return function(...args) {
    return fn(...args).catch(error => {
      console.error("Async error:", error);
      // Handle or re-throw
    });
  };
}

// Result pattern (Go-style)
async function safeFetch(url) {
  try {
    const data = await fetch(url).then(r => r.json());
    return [data, null];  // [result, error]
  } catch (error) {
    return [null, error];  // [result, error]
  }
}

// Usage
const [data, error] = await safeFetch("https://api.example.com/data");
if (error) {
  console.error("Failed:", error);
} else {
  console.log("Data:", data);
}
```

---

## 3.6 Regular Expressions

```js
// Creating regex
const regex1 = /hello/;
const regex2 = new RegExp("hello");

// Testing
/hello/.test("hello world");   // true
/hello/.test("goodbye world"); // false

// Matching
"hello world".match(/hello/);  // ["hello", index: 0, ...]
"hello hello".match(/hello/g); // ["hello", "hello"] (all matches)

// Replacing
"hello world".replace(/world/, "JS"); // "hello JS"

// Common patterns
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
emailRegex.test("user@example.com");     // true
emailRegex.test("not-an-email");         // false

const phoneRegex = /^\+?[\d\s-]{10,}$/;
const urlRegex = /^https?:\/\/.+/;
const hexColor = /^#([0-9a-f]{3}){1,2}$/i;

// Extracting with groups
const dateRegex = /(\d{4})-(\d{2})-(\d{2})/;
const match = "2024-01-15".match(dateRegex);
// match[0] = "2024-01-15" (full match)
// match[1] = "2024" (year)
// match[2] = "01" (month)
// match[3] = "15" (day)
```

---

## 3.7 Mini-Project: API Data Manager

```js
class APIManager {
  constructor(baseURL) {
    this.baseURL = baseURL;
    this.cache = new Map();
  }

  async fetch(endpoint) {
    const url = `${this.baseURL}${endpoint}`;

    if (this.cache.has(url)) {
      console.log("Returning cached data");
      return this.cache.get(url);
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    this.cache.set(url, data);
    return data;
  }

  clearCache() {
    this.cache.clear();
  }

  async getUsers() {
    return this.fetch("/users");
  }

  async getPosts(userId) {
    return this.fetch(`/posts?userId=${userId}`);
  }

  async getComments(postId) {
    return this.fetch(`/comments?postId=${postId}`);
  }
}

// Usage
(async () => {
  const api = new APIManager("https://jsonplaceholder.typicode.com");

  try {
    const users = await api.getUsers();
    console.log(`Found ${users.length} users`);

    const posts = await api.getPosts(1);
    console.log(`User 1 has ${posts.length} posts`);
  } catch (error) {
    console.error("API Error:", error.message);
  }
})();
```

**Level 3 Complete!** You now know: promises, async/await, fetch API, closures, error handling, and regex.

---

# LEVEL 4: DETAILED

## 4.1 DOM Manipulation

### Selecting Elements

```js
// Single element
const header = document.getElementById("header");
const firstBtn = document.querySelector(".btn");     // First match
const container = document.querySelector("#app");    // By ID

// Multiple elements
const buttons = document.querySelectorAll(".btn");   // NodeList
const divs = document.getElementsByTagName("div");   // HTMLCollection
const items = document.getElementsByClassName("item");

// Loop through NodeList
document.querySelectorAll(".item").forEach(el => {
  console.log(el.textContent);
});
```

### Creating and Modifying Elements

```js
// Create element
const div = document.createElement("div");
const text = document.createTextNode("Hello");

// Add content
div.textContent = "Hello World";           // Text only (safe)
div.innerHTML = "<strong>Hello</strong>";  // HTML (XSS risk!)
div.innerText = "Hello ";                // Rendered text

// Insert into DOM
document.body.appendChild(div);
parent.insertBefore(child, referenceChild);
parent.append(child);         // Modern: add to end
parent.prepend(child);        // Modern: add to start

// Remove
element.remove();             // Modern
parent.removeChild(child);    // Legacy
```

### Attributes and Classes

```js
// Attributes
element.setAttribute("id", "main");
element.getAttribute("id");        // "main"
element.hasAttribute("id");        // true
element.removeAttribute("id");

// Data attributes
element.dataset.userId = "123";
element.dataset.userRole = "admin";

// Classes - Best way
element.classList.add("active");
element.classList.remove("hidden");
element.classList.toggle("visible");
element.classList.contains("active");  // true/false
element.classList.replace("old", "new");

// Styles
element.style.color = "red";
element.style.backgroundColor = "blue";
element.style.cssText = "color: red; background: blue;";
element.style.setProperty("--custom-prop", "value");
```

### Traversal

```js
// Parent
element.parentElement;
element.closest(".container");  // Nearest ancestor matching selector

// Children
element.children;              // HTMLCollection (elements only)
element.firstElementChild;
element.lastElementChild;

// Siblings
element.nextElementSibling;
element.previousElementSibling;
```

---

## 4.2 Event Handling

### Adding Event Listeners

```js
// Basic
button.addEventListener("click", function(event) {
  console.log("Button clicked!");
});

// With arrow function
button.addEventListener("click", (event) => {
  console.log("Clicked:", event.target);
});

// Options
button.addEventListener("click", handler, { once: true });    // Fire once
button.addEventListener("click", handler, { capture: true }); // Capture phase
button.addEventListener("click", handler, { passive: true }); // Can't preventDefault
```

### The Event Object

```js
element.addEventListener("click", (event) => {
  event.target;               // Element that triggered event
  event.currentTarget;        // Element listener is attached to
  event.type;                 // "click"
  event.preventDefault();     // Stop default (e.g., link navigation)
  event.stopPropagation();    // Stop bubbling up
  event.stopImmediatePropagation(); // Stop other listeners too

  // Mouse events
  event.clientX;              // X position relative to viewport
  event.clientY;              // Y position relative to viewport
  event.pageX;                // X position relative to page
  event.pageY;                // Y position relative to page

  // Keyboard events
  event.key;                  // "Enter", "Escape", etc.
  event.code;                 // "KeyA", "Digit1", etc.
  event.ctrlKey;              // true if Ctrl held
  event.shiftKey;             // true if Shift held
});
```

### Event Delegation

```js
// Instead of adding listeners to many children
document.querySelector("#list").addEventListener("click", (e) => {
  const item = e.target.closest("li");
  if (!item) return;  // Not a list item

  console.log("Clicked item:", item.textContent);
});

// Filter by selector
parent.addEventListener("click", (e) => {
  if (e.target.matches(".delete-btn")) {
    const item = e.target.closest(".todo-item");
    item.remove();
  }
  if (e.target.matches(".edit-btn")) {
    // Handle edit
  }
});
```

### Common Events

```js
// Mouse
element.addEventListener("click", handler);
element.addEventListener("dblclick", handler);
element.addEventListener("mouseenter", handler);
element.addEventListener("mouseleave", handler);
element.addEventListener("mousemove", handler);

// Keyboard
document.addEventListener("keydown", handler);
document.addEventListener("keyup", handler);

// Form
form.addEventListener("submit", handler);
input.addEventListener("change", handler);   // Value changed and blurred
input.addEventListener("input", handler);    // Every keystroke
input.addEventListener("focus", handler);
input.addEventListener("blur", handler);

// Window
window.addEventListener("scroll", handler);
window.addEventListener("resize", handler);
window.addEventListener("load", handler);  // Everything loaded
document.addEventListener("DOMContentLoaded", handler); // DOM ready
```

---

## 4.3 Browser Storage

### localStorage

```js
// Save
localStorage.setItem("theme", "dark");
localStorage.setItem("user", JSON.stringify({ name: "Alice", id: 1 }));

// Read
const theme = localStorage.getItem("theme");          // "dark"
const user = JSON.parse(localStorage.getItem("user")); // { name: "Alice", id: 1 }

// Remove
localStorage.removeItem("theme");

// Clear all
localStorage.clear();

// Check size
localStorage.length;
```

### sessionStorage

```js
// Same API as localStorage, but cleared when tab closes
sessionStorage.setItem("temp", "data");
sessionStorage.getItem("temp");
```

### Practical Storage Patterns

```js
// Generic storage helper
const storage = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;  // Storage full or disabled
    }
  },

  remove(key) {
    localStorage.removeItem(key);
  },

  clear() {
    localStorage.clear();
  }
};

// Usage
storage.set("preferences", { theme: "dark", fontSize: 16 });
const prefs = storage.get("preferences", { theme: "light" });
```

### IndexedDB (Basic)

```js
// Simple IndexedDB wrapper
const db = {
  async open(name, version, upgrade) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(name, version);
      request.onupgradeneeded = upgrade;
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  async add(storeName, data) {
    const db = await this.db;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const store = tx.objectStore(storeName);
      const request = store.add(data);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  async getAll(storeName) {
    const db = await this.db;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const store = tx.objectStore(storeName);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
};
```

---

## 4.4 Design Patterns in JavaScript

### Module Pattern

```js
const CounterModule = (() => {
  let count = 0;  // Private variable

  return {
    increment() {
      count++;
      return count;
    },
    decrement() {
      count--;
      return count;
    },
    getCount() {
      return count;
    },
    reset() {
      count = 0;
    }
  };
})();

CounterModule.increment();  // 1
CounterModule.increment();  // 2
console.log(CounterModule.getCount());  // 2
```

### Observer Pattern

```js
class EventEmitter {
  constructor() {
    this.events = {};
  }

  on(event, listener) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(listener);
    return () => this.off(event, listener);  // Return unsubscribe
  }

  off(event, listener) {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter(l => l !== listener);
  }

  emit(event, ...args) {
    if (!this.events[event]) return;
    this.events[event].forEach(listener => listener(...args));
  }
}

// Usage
const bus = new EventEmitter();
const unsub = bus.on("user:login", (user) => {
  console.log(`User logged in: ${user.name}`);
});
bus.emit("user:login", { name: "Alice" });
unsub();  // Remove listener
```

### Factory Pattern

```js
class UserFactory {
  createUser(type, data) {
    switch (type) {
      case "admin":
        return { ...data, role: "admin", permissions: ["all"] };
      case "editor":
        return { ...data, role: "editor", permissions: ["read", "write"] };
      case "viewer":
        return { ...data, role: "viewer", permissions: ["read"] };
      default:
        throw new Error(`Unknown user type: ${type}`);
    }
  }
}

const factory = new UserFactory();
const admin = factory.createUser("admin", { name: "Alice" });
```

### Singleton Pattern

```js
class Database {
  constructor() {
    if (Database.instance) {
      return Database.instance;
    }
    this.connection = null;
    Database.instance = this;
  }

  connect() {
    console.log("Connecting to database...");
    this.connection = "connected";
  }
}

const db1 = new Database();
const db2 = new Database();
console.log(db1 === db2);  // true (same instance)
```

---

## 4.5 Performance Optimization

### Debouncing

```js
function debounce(fn, delay = 300) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Usage: search input
const searchInput = document.querySelector("#search");
searchInput.addEventListener("input", debounce(async (e) => {
  const results = await fetch(`/search?q=${e.target.value}`);
  console.log(results);
}, 500));
```

### Throttling

```js
function throttle(fn, limit = 100) {
  let inThrottle = false;
  return function(...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// Usage: scroll handler
window.addEventListener("scroll", throttle(() => {
  console.log("Scrolled at:", window.scrollY);
}, 200));
```

### Memoization

```js
function memoize(fn) {
  const cache = new Map();
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      console.log("Cache hit");
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

// Usage
const fibonacci = memoize((n) => {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
});
console.log(fibonacci(40));  // Fast (cached)
console.log(fibonacci(40));  // Instant (from cache)
```

### DOM Performance Tips

```js
// BAD: Multiple reflows
const list = document.querySelector("#list");
for (let i = 0; i < 1000; i++) {
  list.innerHTML += `<li>Item ${i}</li>`;  // Reflows every time!
}

// GOOD: Document fragment
const fragment = document.createDocumentFragment();
for (let i = 0; i < 1000; i++) {
  const li = document.createElement("li");
  li.textContent = `Item ${i}`;
  fragment.appendChild(li);
}
list.appendChild(fragment);  // Single reflow

// Batch reads/writes
// BAD: Layout thrashing
for (let i = 0; i < elements.length; i++) {
  const height = elements[i].offsetHeight;  // Read (forces layout)
  elements[i].style.height = height * 2 + "px";  // Write (invalidates)
}

// GOOD: Batch reads, then writes
const heights = elements.map(el => el.offsetHeight);  // Read all
elements.forEach((el, i) => {
  el.style.height = heights[i] * 2 + "px";  // Write all
});
```

---

## 4.6 Capstone Project: Complete Web Application

```js
// A complete notes app with localStorage, DOM manipulation, and events

class NotesApp {
  constructor() {
    this.notes = this.loadNotes();
    this.render();
    this.bindEvents();
  }

  loadNotes() {
    try {
      return JSON.parse(localStorage.getItem("notes")) || [];
    } catch {
      return [];
    }
  }

  saveNotes() {
    localStorage.setItem("notes", JSON.stringify(this.notes));
  }

  addNote(title, content) {
    this.notes.push({
      id: Date.now(),
      title,
      content,
      createdAt: new Date().toISOString(),
      pinned: false,
    });
    this.saveNotes();
    this.render();
  }

  deleteNote(id) {
    this.notes = this.notes.filter(note => note.id !== id);
    this.saveNotes();
    this.render();
  }

  togglePin(id) {
    const note = this.notes.find(n => n.id === id);
    if (note) {
      note.pinned = !note.pinned;
      this.saveNotes();
      this.render();
    }
  }

  searchNotes(query) {
    const filtered = this.notes.filter(note =>
      note.title.toLowerCase().includes(query.toLowerCase()) ||
      note.content.toLowerCase().includes(query.toLowerCase())
    );
    this.render(filtered);
  }

  createNoteElement(note) {
    const div = document.createElement("div");
    div.className = `note ${note.pinned ? "pinned" : ""}`;
    div.innerHTML = `
      <h3>${note.title}</h3>
      <p>${note.content}</p>
      <small>${new Date(note.createdAt).toLocaleDateString()}</small>
      <div class="note-actions">
        <button class="pin-btn">${note.pinned ? "Unpin" : "Pin"}</button>
        <button class="delete-btn">Delete</button>
      </div>
    `;
    div.querySelector(".pin-btn").addEventListener("click", () => {
      this.togglePin(note.id);
    });
    div.querySelector(".delete-btn").addEventListener("click", () => {
      this.deleteNote(note.id);
    });
    return div;
  }

  render(notes = null) {
    const container = document.querySelector("#notes-container");
    if (!container) return;

    const items = notes || this.notes;
    const sorted = [...items].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    container.innerHTML = "";
    sorted.forEach(note => {
      container.appendChild(this.createNoteElement(note));
    });
  }

  bindEvents() {
    const form = document.querySelector("#note-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = form.querySelector("#note-title").value;
        const content = form.querySelector("#note-content").value;
        if (title && content) {
          this.addNote(title, content);
          form.reset();
        }
      });
    }

    const search = document.querySelector("#search-notes");
    if (search) {
      const debouncedSearch = debounce((e) => {
        this.searchNotes(e.target.value);
      }, 300);
      search.addEventListener("input", debouncedSearch);
    }
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  const app = new NotesApp();
});
```

**Level 4 Complete!** You now know: DOM manipulation, events, storage, design patterns, performance optimization, and can build complete web applications.

---

## Final Words

You've completed all 4 levels of the JavaScript Study Manual. Here's what you've learned:

| Level | Topics | Can Do |
|-------|--------|--------|
| GOOD | Variables, types, operators, control flow, arrays, loops, functions | Write basic programs |
| SIMPLE | Objects, classes, array methods, string methods, destructuring | Work with complex data |
| COMPLEX | Promises, async/await, fetch, closures, error handling, regex | Build API applications |
| DETAILED | DOM, events, storage, patterns, performance | Build complete web apps |

**Next steps:** React, Node.js, TypeScript, or start building your own projects!

---

*Keep coding. Keep building. Keep learning.*
