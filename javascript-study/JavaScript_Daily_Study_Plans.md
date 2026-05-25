# JavaScript Daily Study Plans

## 28-Day Curriculum with Exercises and Solutions

---

# WEEK 1: FOUNDATIONS (GOOD)

## Day 1: Variables & Data Types

### Learning Goals
- Understand variables (`let`, `const`)
- Know the 7 data types
- Use `typeof` operator

### Exercises

**Exercise 1:** Create variables for your name, age, and favorite color. Log them all.

```js
// Solution
let name = "Alice";
let age = 25;
let favoriteColor = "blue";
console.log(`My name is ${name}, I am ${age}, and my favorite color is ${favoriteColor}.`);
```

**Exercise 2:** Create a constant for the year you were born. Calculate and log your age.

```js
// Solution
const birthYear = 2000;
const currentYear = 2026;
const myAge = currentYear - birthYear;
console.log(`I am ${myAge} years old.`);
```

**Exercise 3:** Use `typeof` to check the types of: "hello", 42, true, null, undefined, and an array.

```js
// Solution
console.log(typeof "hello");    // "string"
console.log(typeof 42);         // "number"
console.log(typeof true);       // "boolean"
console.log(typeof null);       // "object" (famous bug!)
console.log(typeof undefined);  // "undefined"
console.log(typeof [1, 2, 3]);  // "object"
```

**Exercise 4:** Declare a variable without assigning it. Log it. Then assign a value and log again.

```js
// Solution
let myVar;
console.log(myVar);  // undefined
myVar = "Now I have a value!";
console.log(myVar);  // "Now I have a value!"
```

**Exercise 5:** Create a variable `temperature` as a number. Convert it to a string using two different methods.

```js
// Solution
let temperature = 25;
console.log(String(temperature));  // "25"
console.log(temperature.toString());  // "25"
console.log(temperature + "");    // "25" (implicit conversion)
```

---

## Day 2: Operators & Type Conversion

### Learning Goals
- Arithmetic, assignment, comparison operators
- Type coercion vs explicit conversion
- String concatenation vs template literals

### Exercises

**Exercise 1:** Calculate the total cost of 3 items priced at $12.99, $5.50, and $8.75 with 8% tax.

```js
// Solution
const item1 = 12.99;
const item2 = 5.50;
const item3 = 8.75;
const subtotal = item1 + item2 + item3;
const tax = subtotal * 0.08;
const total = subtotal + tax;
console.log(`Total: $${total.toFixed(2)}`);  // "Total: $29.41"
```

**Exercise 2:** Create variables a=10 and b=3. Show results of +, -, *, /, %, and **.

```js
// Solution
const a = 10, b = 3;
console.log(a + b);  // 13
console.log(a - b);  // 7
console.log(a * b);  // 30
console.log(a / b);  // 3.333...
console.log(a % b);  // 1
console.log(a ** b); // 1000
```

**Exercise 3:** Predict and verify the output:
```js
console.log("5" + 3);     // "53" (number coerced to string)
console.log("5" - 3);     // 2 (string coerced to number)
console.log("5" * "3");   // 15 (both coerced to numbers)
console.log("hello" - 1); // NaN (can't convert "hello")
```

**Exercise 4:** Use strict and loose equality to compare 5 and "5". Observe the difference.

```js
// Solution
console.log(5 == "5");   // true (loose equality coerces types)
console.log(5 === "5");  // false (strict equality checks types)
```

**Exercise 5:** Write a program that swaps two variables WITHOUT using a third variable.

```js
// Solution
let x = 5, y = 10;
x = x + y;  // x = 15
y = x - y;  // y = 5
x = x - y;  // x = 10
console.log(x, y);  // 10, 5
```

---

## Day 3: Control Flow (if/else)

### Learning Goals
- if, else if, else
- Comparison and logical operators
- Truthy and falsy values

### Exercises

**Exercise 1:** Write code that checks if a number is positive, negative, or zero.

```js
// Solution
const num = -3;
if (num > 0) {
  console.log("Positive");
} else if (num < 0) {
  console.log("Negative");
} else {
  console.log("Zero");
}
```

**Exercise 2:** Check if a year is a leap year. (Leap years: divisible by 400, or divisible by 4 but not 100.)

```js
// Solution
const year = 2024;
const isLeap = (year % 400 === 0) || (year % 4 === 0 && year % 100 !== 0);
console.log(`${year} is ${isLeap ? "" : "not "}a leap year.`);
```

**Exercise 3:** Determine the grade from a score (90+ = A, 80+ = B, 70+ = C, 60+ = D, below = F).

```js
// Solution
const score = 85;
let grade;
if (score >= 90) grade = "A";
else if (score >= 80) grade = "B";
else if (score >= 70) grade = "C";
else if (score >= 60) grade = "D";
else grade = "F";
console.log(`Score: ${score}, Grade: ${grade}`);
```

**Exercise 4:** Check if someone can vote (age >= 18) AND is a citizen.

```js
// Solution
const age = 20;
const isCitizen = true;
if (age >= 18 && isCitizen) {
  console.log("You can vote!");
} else {
  console.log("You cannot vote.");
}
```

**Exercise 5:** Write a simple login check. If username is empty, say "Username required". If password is less than 6 chars, say "Password too short". If both valid, say "Welcome!".

```js
// Solution
const username = "alice";
const password = "secret123";
if (!username) {
  console.log("Username required");
} else if (password.length < 6) {
  console.log("Password too short");
} else {
  console.log("Welcome!");
}
```

---

## Day 4: Arrays

### Learning Goals
- Create and access arrays
- Array length and indexing
- Basic array methods (push, pop, shift, unshift)

### Exercises

**Exercise 1:** Create an array of 5 favorite foods. Log the first, middle, and last items.

```js
// Solution
const foods = ["pizza", "sushi", "tacos", "pasta", "ice cream"];
console.log(foods[0]);                     // First
console.log(foods[Math.floor(foods.length / 2)]);  // Middle
console.log(foods[foods.length - 1]);      // Last
```

**Exercise 2:** Start with an empty array. Use push/unshift to add items, then pop/shift to remove them.

```js
// Solution
const items = [];
items.push("end");        // ["end"]
items.unshift("start");   // ["start", "end"]
items.push("last");       // ["start", "end", "last"]
items.pop();              // ["start", "end"]
items.shift();            // ["end"]
console.log(items);       // ["end"]
```

**Exercise 3:** Find the index of "banana" in an array of fruits. If found, log it; if not, log "Not found".

```js
// Solution
const fruits = ["apple", "orange", "banana", "grape"];
const index = fruits.indexOf("banana");
if (index !== -1) {
  console.log(`Found at index ${index}`);
} else {
  console.log("Not found");
}
```

**Exercise 4:** Concatenate two arrays using spread operator.

```js
// Solution
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];
const combined = [...arr1, ...arr2];
console.log(combined);  // [1, 2, 3, 4, 5, 6]
```

**Exercise 5:** Given an array of numbers, create a new array with each number doubled (use a loop).

```js
// Solution
const numbers = [1, 2, 3, 4, 5];
const doubled = [];
for (let i = 0; i < numbers.length; i++) {
  doubled.push(numbers[i] * 2);
}
console.log(doubled);  // [2, 4, 6, 8, 10]
```

---

## Day 5: Loops

### Learning Goals
- for, while, do...while loops
- break and continue
- Looping through arrays

### Exercises

**Exercise 1:** Print all numbers from 1 to 10 using a for loop.

```js
// Solution
for (let i = 1; i <= 10; i++) {
  console.log(i);
}
```

**Exercise 2:** Print all even numbers from 2 to 20 using a while loop.

```js
// Solution
let i = 2;
while (i <= 20) {
  console.log(i);
  i += 2;
}
```

**Exercise 3:** Calculate the sum of numbers 1 to 100.

```js
// Solution
let sum = 0;
for (let i = 1; i <= 100; i++) {
  sum += i;
}
console.log(sum);  // 5050
```

**Exercise 4:** Print a multiplication table (1-5) using nested loops.

```js
// Solution
for (let i = 1; i <= 5; i++) {
  let row = "";
  for (let j = 1; j <= 5; j++) {
    row += (i * j).toString().padStart(3);
  }
  console.log(row);
}
```

**Exercise 5:** Loop through an array and skip "skip" values, stop at "stop".

```js
// Solution
const items = ["a", "skip", "b", "c", "stop", "d"];
for (const item of items) {
  if (item === "skip") continue;
  if (item === "stop") break;
  console.log(item);  // "a", "b", "c"
}
```

---

## Day 6: Functions

### Learning Goals
- Function declarations and expressions
- Parameters and return values
- Arrow functions
- Scope basics

### Exercises

**Exercise 1:** Write a function `isEven` that returns true if a number is even.

```js
// Solution
function isEven(num) {
  return num % 2 === 0;
}
console.log(isEven(4));  // true
console.log(isEven(7));  // false
```

**Exercise 2:** Write a function `max` that returns the larger of two numbers.

```js
// Solution
const max = (a, b) => a > b ? a : b;
console.log(max(5, 10));   // 10
console.log(max(-3, -1));  // -1
```

**Exercise 3:** Write a function `reverseString` that reverses a string.

```js
// Solution
function reverseString(str) {
  return str.split("").reverse().join("");
}
console.log(reverseString("hello"));  // "olleh"
```

**Exercise 4:** Write a function `countVowels` that counts vowels (a, e, i, o, u) in a string.

```js
// Solution
function countVowels(str) {
  let count = 0;
  const vowels = "aeiouAEIOU";
  for (const char of str) {
    if (vowels.includes(char)) count++;
  }
  return count;
}
console.log(countVowels("hello world"));  // 3
```

**Exercise 5:** Write a function `createCounter` that returns a function. Each call to the returned function increments and returns a counter.

```js
// Solution
function createCounter(start = 0) {
  let count = start;
  return () => ++count;
}
const counter = createCounter();
console.log(counter());  // 1
console.log(counter());  // 2
console.log(counter());  // 3
```

---

## Day 7: Mini Project - Number Guessing Game

Build a complete number guessing game with:

```js
// Number Guessing Game
const secret = Math.floor(Math.random() * 100) + 1;
let attempts = 0;
let guess = null;
let playing = true;

console.log("I'm thinking of a number between 1 and 100.");

while (playing) {
  guess = parseInt(prompt("Enter your guess:"));
  attempts++;

  if (isNaN(guess) || guess < 1 || guess > 100) {
    console.log("Please enter a valid number between 1 and 100.");
    continue;
  }

  if (guess < secret) {
    console.log("Too low!");
  } else if (guess > secret) {
    console.log("Too high!");
  } else {
    console.log(`Correct! You got it in ${attempts} attempts!`);
    playing = false;
  }
}
```

**Extension:** Add difficulty levels (easy: 1-50, medium: 1-100, hard: 1-500) and a max attempts limit.

---

# WEEK 2: CORE CONCEPTS (SIMPLE)

## Day 8: Objects

### Learning Goals
- Object creation and property access
- Adding/modifying/deleting properties
- Object methods

### Exercises

**Exercise 1:** Create a `book` object with title, author, year, and a method that returns a formatted description.

```js
// Solution
const book = {
  title: "The Great Gatsby",
  author: "F. Scott Fitzgerald",
  year: 1925,
  getDescription() {
    return `${this.title} by ${this.author} (${this.year})`;
  }
};
console.log(book.getDescription());
```

**Exercise 2:** Write a function that counts the number of properties in an object.

```js
// Solution
function countProperties(obj) {
  return Object.keys(obj).length;
}
const car = { make: "Toyota", model: "Camry", year: 2022 };
console.log(countProperties(car));  // 3
```

**Exercise 3:** Merge two objects using spread, with the second object taking priority.

```js
// Solution
const defaults = { theme: "light", fontSize: 14, showSidebar: true };
const userPrefs = { fontSize: 16, showSidebar: false };
const settings = { ...defaults, ...userPrefs };
console.log(settings);
// { theme: "light", fontSize: 16, showSidebar: false }
```

**Exercise 4:** Destructure an object with nested properties.

```js
// Solution
const user = {
  name: "Alice",
  address: {
    city: "New York",
    zip: "10001"
  }
};
const { name, address: { city, zip } } = user;
console.log(name, city, zip);  // "Alice" "New York" "10001"
```

**Exercise 5:** Create an object that stores a person's name and an array of their hobbies. Add a method to add a hobby and one to list all hobbies.

```js
// Solution
const person = {
  name: "Bob",
  hobbies: ["reading", "hiking"],
  addHobby(hobby) {
    this.hobbies.push(hobby);
  },
  listHobbies() {
    console.log(`${this.name}'s hobbies: ${this.hobbies.join(", ")}`);
  }
};
person.addHobby("coding");
person.listHobbies();
```

---

## Day 9: Classes

### Learning Goals
- Class syntax
- Constructor
- Methods
- Inheritance

### Exercises

**Exercise 1:** Create a `Rectangle` class with width, height, area(), and perimeter() methods.

```js
// Solution
class Rectangle {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }
  area() {
    return this.width * this.height;
  }
  perimeter() {
    return 2 * (this.width + this.height);
  }
}
const rect = new Rectangle(5, 3);
console.log(rect.area());        // 15
console.log(rect.perimeter());   // 16
```

**Exercise 2:** Create a `BankAccount` class with deposit, withdraw, and getBalance methods. Prevent overdraft.

```js
// Solution
class BankAccount {
  constructor(owner, balance = 0) {
    this.owner = owner;
    this._balance = balance;
  }
  deposit(amount) {
    if (amount > 0) {
      this._balance += amount;
      return `Deposited $${amount}. Balance: $${this._balance}`;
    }
    return "Invalid amount";
  }
  withdraw(amount) {
    if (amount > 0 && amount <= this._balance) {
      this._balance -= amount;
      return `Withdrew $${amount}. Balance: $${this._balance}`;
    }
    return "Insufficient funds or invalid amount";
  }
  getBalance() {
    return this._balance;
  }
}
```

**Exercise 3:** Extend `Rectangle` into a `Square` class.

```js
// Solution
class Square extends Rectangle {
  constructor(side) {
    super(side, side);
  }
}
const square = new Square(4);
console.log(square.area());        // 16
console.log(square.perimeter());   // 16
```

**Exercise 4:** Create a static method on a class.

```js
// Solution
class Calculator {
  static add(a, b) { return a + b; }
  static subtract(a, b) { return a - b; }
  static multiply(a, b) { return a * b; }
  static divide(a, b) {
    if (b === 0) return "Cannot divide by zero";
    return a / b;
  }
}
console.log(Calculator.add(10, 5));  // 15
```

**Exercise 5:** Create a `Library` class that manages a collection of books (add, remove, find, list).

```js
// Solution
class Library {
  constructor() { this.books = []; }
  add(book) { this.books.push(book); }
  remove(title) {
    this.books = this.books.filter(b => b.title !== title);
  }
  findByAuthor(author) {
    return this.books.filter(b => b.author === author);
  }
  list() {
    this.books.forEach(b => console.log(`${b.title} by ${b.author}`));
  }
}
```

---

## Day 10: Array Methods (map)

### Learning Goals
- Transform arrays with map()
- map with index and original array

### Exercises

**Exercise 1:** Double every number in an array.

```js
const nums = [1, 2, 3, 4, 5];
const doubled = nums.map(n => n * 2);
console.log(doubled);  // [2, 4, 6, 8, 10]
```

**Exercise 2:** Convert an array of temperatures from Celsius to Fahrenheit.

```js
// Solution
const celsius = [0, 10, 20, 30, 40];
const fahrenheit = celsius.map(c => c * 9 / 5 + 32);
console.log(fahrenheit);  // [32, 50, 68, 86, 104]
```

**Exercise 3:** Given an array of names, return "Hello, {name}!" for each.

```js
// Solution
const names = ["Alice", "Bob", "Charlie"];
const greetings = names.map(n => `Hello, ${n}!`);
console.log(greetings);
// ["Hello, Alice!", "Hello, Bob!", "Hello, Charlie!"]
```

**Exercise 4:** Transform an array of products to just their names with prices formatted.

```js
// Solution
const products = [
  { name: "Laptop", price: 999 },
  { name: "Mouse", price: 25 },
  { name: "Keyboard", price: 75 }
];
const formatted = products.map(p => `${p.name}: $${p.price}`);
console.log(formatted);
// ["Laptop: $999", "Mouse: $25", "Keyboard: $75"]
```

**Exercise 5:** Use map with index to create numbered list items.

```js
// Solution
const items = ["Learn JS", "Build project", "Get job"];
const numbered = items.map((item, i) => `${i + 1}. ${item}`);
console.log(numbered);
// ["1. Learn JS", "2. Build project", "3. Get job"]
```

---

## Day 11: Array Methods (filter, reduce)

### Learning Goals
- Filter arrays with filter()
- Accumulate with reduce()
- Method chaining

### Exercises

**Exercise 1:** Filter out all numbers less than 10.

```js
// Solution
const numbers = [5, 12, 8, 20, 3, 15];
const big = numbers.filter(n => n >= 10);
console.log(big);  // [12, 20, 15]
```

**Exercise 2:** Filter active users and get only their names.

```js
// Solution
const users = [
  { name: "Alice", active: true },
  { name: "Bob", active: false },
  { name: "Charlie", active: true }
];
const activeNames = users.filter(u => u.active).map(u => u.name);
console.log(activeNames);  // ["Alice", "Charlie"]
```

**Exercise 3:** Find the total of all numbers in an array using reduce.

```js
// Solution
const nums = [10, 20, 30, 40, 50];
const total = nums.reduce((sum, n) => sum + n, 0);
console.log(total);  // 150
```

**Exercise 4:** Find the most expensive product.

```js
// Solution
const products = [
  { name: "Laptop", price: 999 },
  { name: "Mouse", price: 25 },
  { name: "Monitor", price: 350 }
];
const mostExpensive = products.reduce((max, p) =>
  p.price > max.price ? p : max
);
console.log(mostExpensive.name);  // "Laptop"
```

**Exercise 5:** Chain filter, map, and reduce: given numbers, double the even ones and sum them.

```js
// Solution
const nums = [1, 2, 3, 4, 5, 6];
const result = nums
  .filter(n => n % 2 === 0)     // [2, 4, 6]
  .map(n => n * 2)               // [4, 8, 12]
  .reduce((sum, n) => sum + n, 0); // 24
console.log(result);  // 24
```

---

## Day 12: String Methods

### Learning Goals
- Common string methods
- Searching and extracting
- Transforming strings

### Exercises

**Exercise 1:** Check if a string is a palindrome (reads same forward and backward).

```js
// Solution
function isPalindrome(str) {
  const clean = str.toLowerCase().replace(/[^a-z0-9]/g, "");
  return clean === clean.split("").reverse().join("");
}
console.log(isPalindrome("racecar"));     // true
console.log(isPalindrome("A man, a plan, a canal: Panama"));  // true
```

**Exercise 2:** Capitalize the first letter of each word in a sentence.

```js
// Solution
function capitalizeWords(str) {
  return str.split(" ").map(word =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  ).join(" ");
}
console.log(capitalizeWords("hello world!"));  // "Hello World!"
```

**Exercise 3:** Truncate a string to a given length and add "..." if truncated.

```js
// Solution
function truncate(str, maxLength) {
  return str.length > maxLength ? str.slice(0, maxLength) + "..." : str;
}
console.log(truncate("Hello, world!", 5));  // "Hello..."
```

**Exercise 4:** Count occurrences of a substring in a string.

```js
// Solution
function countOccurrences(str, sub) {
  return str.split(sub).length - 1;
}
console.log(countOccurrences("hello hello world", "hello"));  // 2
```

**Exercise 5:** Convert a string to camelCase.

```js
// Solution
function toCamelCase(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+(.)/g, (_, char) => char.toUpperCase());
}
console.log(toCamelCase("hello world example"));  // "helloWorldExample"
```

---

## Day 13: Destructuring & Template Literals

### Exercises

**Exercise 1:** Swap two variables using destructuring.

```js
// Solution
let a = 1, b = 2;
[a, b] = [b, a];
console.log(a, b);  // 2, 1
```

**Exercise 2:** Destructure the first and third elements from an array.

```js
// Solution
const colors = ["red", "green", "blue"];
const [first, , third] = colors;
console.log(first, third);  // "red" "blue"
```

**Exercise 3:** Destructure an object with default values.

```js
// Solution
const user = { name: "Alice" };
const { name, age = 18, city = "Unknown" } = user;
console.log(name, age, city);  // "Alice" 18 "Unknown"
```

**Exercise 4:** Use a template literal to generate an HTML list from an array.

```js
// Solution
const items = ["Apples", "Bananas", "Oranges"];
const html = `<ul>
  ${items.map(item => `  <li>${item}</li>`).join("\n")}
</ul>`;
console.log(html);
```

**Exercise 5:** Write a tagged template function that highlights numbers in a string.

```js
// Solution
function highlight(strings, ...values) {
  return strings.reduce((result, str, i) => {
    const val = values[i];
    return result + str + (val !== undefined ? `<strong>${val}</strong>` : "");
  }, "");
}
const price = 29.99;
const qty = 3;
console.log(highlight`Total: $${price} x ${qty} = $${price * qty}`);
```

---

## Day 14: Mini Project - Todo List

Build a complete Todo List application:

```js
class TodoList {
  constructor() {
    this.todos = [];
  }

  add(title) {
    this.todos.push({
      id: Date.now(),
      title,
      completed: false,
      createdAt: new Date()
    });
  }

  remove(id) {
    this.todos = this.todos.filter(t => t.id !== id);
  }

  toggle(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) todo.completed = !todo.completed;
  }

  edit(id, newTitle) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) todo.title = newTitle;
  }

  getStats() {
    return {
      total: this.todos.length,
      completed: this.todos.filter(t => t.completed).length,
      pending: this.todos.filter(t => !t.completed).length,
    };
  }

  getSorted() {
    return [...this.todos].sort((a, b) => a.completed - b.completed);
  }

  clearCompleted() {
    this.todos = this.todos.filter(t => !t.completed);
  }

  search(query) {
    return this.todos.filter(t =>
      t.title.toLowerCase().includes(query.toLowerCase())
    );
  }

  list() {
    this.todos.forEach((t, i) => {
      const status = t.completed ? "[x]" : "[ ]";
      console.log(`${i + 1}. ${status} ${t.title}`);
    });
  }
}
```

---

# WEEK 3: ADVANCED (COMPLEX)

## Day 15: Promises

### Learning Goals
- Creating promises
- then/catch/finally
- Chaining

### Exercises

**Exercise 1:** Create a promise that resolves after 2 seconds with a message.

```js
// Solution
const delayed = new Promise((resolve) => {
  setTimeout(() => resolve("Done after 2 seconds"), 2000);
});
delayed.then(msg => console.log(msg));
```

**Exercise 2:** Create a promise that randomly resolves or rejects.

```js
// Solution
const randomPromise = new Promise((resolve, reject) => {
  const success = Math.random() > 0.5;
  setTimeout(() => {
    success ? resolve("Success!") : reject("Failed!");
  }, 1000);
});
randomPromise
  .then(result => console.log(result))
  .catch(error => console.error(error));
```

**Exercise 3:** Chain three promises where each depends on the previous.

```js
// Solution
function step1() {
  return new Promise(resolve => setTimeout(() => resolve(10), 500));
}
function step2(n) {
  return new Promise(resolve => setTimeout(() => resolve(n * 2), 500));
}
function step3(n) {
  return new Promise(resolve => setTimeout(() => resolve(n - 5), 500));
}
step1()
  .then(step2)
  .then(step3)
  .then(result => console.log(result));  // 15
```

**Exercise 4:** Use Promise.all to run multiple promises in parallel.

```js
// Solution
const p1 = Promise.resolve("First");
const p2 = new Promise(resolve => setTimeout(() => resolve("Second"), 1000));
const p3 = Promise.resolve("Third");
Promise.all([p1, p2, p3]).then(results => console.log(results));
// ["First", "Second", "Third"] (after 1 second)
```

**Exercise 5:** Implement a simple timeout wrapper - if a promise takes too long, reject it.

```js
// Solution
function timeout(promise, ms) {
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("Timed out")), ms)
  );
  return Promise.race([promise, timeoutPromise]);
}

const slow = new Promise(resolve => setTimeout(() => resolve("Done"), 3000));
timeout(slow, 2000)
  .then(console.log)
  .catch(err => console.error(err.message));  // "Timed out"
```

---

## Day 16: Async/Await

### Learning Goals
- async/await syntax
- Try/catch with async
- Sequential vs parallel execution

### Exercises

**Exercise 1:** Rewrite a promise chain using async/await.

```js
// Solution
async function processSteps() {
  const result1 = await step1();
  const result2 = await step2(result1);
  const result3 = await step3(result2);
  return result3;
}
processSteps().then(console.log);  // 15
```

**Exercise 2:** Fetch data from an API using async/await with error handling.

```js
// Solution
async function getUser(id) {
  try {
    const res = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const user = await res.json();
    return user;
  } catch (error) {
    console.error("Failed to fetch user:", error.message);
    return null;
  }
}
```

**Exercise 3:** Fetch multiple users in parallel.

```js
// Solution
async function getUsers(ids) {
  const promises = ids.map(id =>
    fetch(`https://jsonplaceholder.typicode.com/users/${id}`).then(r => r.json())
  );
  return Promise.all(promises);
}
getUsers([1, 2, 3]).then(users => console.log(users));
```

**Exercise 4:** Implement a retry mechanism with async/await.

```js
// Solution
async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      if (i === retries - 1) throw error;
      console.log(`Retry ${i + 1}/${retries}...`);
    }
  }
}
```

**Exercise 5:** Process items sequentially with a delay between each.

```js
// Solution
async function processSequentially(items) {
  const results = [];
  for (const item of items) {
    await new Promise(r => setTimeout(r, 500));  // Delay
    const result = await processItem(item);
    results.push(result);
  }
  return results;
}
```

---

## Day 17: Fetch API & Working with Real Data

### Learning Goals
- Making GET/POST requests
- Handling responses
- Error handling

### Exercises

**Exercise 1:** Fetch and display a list of posts from JSONPlaceholder.

```js
// Solution
async function getPosts() {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts");
  const posts = await res.json();
  posts.slice(0, 5).forEach(post => {
    console.log(`${post.id}: ${post.title}`);
  });
}
```

**Exercise 2:** Create a function that posts new data to an API.

```js
// Solution
async function createPost(title, body) {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, body, userId: 1 })
  });
  return res.json();
}
createPost("My Post", "This is the body").then(console.log);
```

**Exercise 3:** Build a function that gets a user and their posts.

```js
// Solution
async function getUserWithPosts(userId) {
  const [user, posts] = await Promise.all([
    fetch(`https://jsonplaceholder.typicode.com/users/${userId}`).then(r => r.json()),
    fetch(`https://jsonplaceholder.typicode.com/posts?userId=${userId}`).then(r => r.json())
  ]);
  return { user, posts };
}
```

**Exercise 4:** Add error handling for network failures.

```js
// Solution
async function safeFetch(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }
    return { data: await res.json(), error: null };
  } catch (error) {
    return { data: null, error: error.message };
  }
}
```

**Exercise 5:** Create a simple API client class.

```js
// Solution
class APIClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }
  async get(endpoint) {
    const res = await fetch(`${this.baseURL}${endpoint}`);
    if (!res.ok) throw new Error(`GET failed: ${res.status}`);
    return res.json();
  }
  async post(endpoint, data) {
    const res = await fetch(`${this.baseURL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    return res.json();
  }
}
```

---

## Day 18: Closures & Scope

### Learning Goals
- Lexical scope
- Closures
- Practical closure use cases

### Exercises

**Exercise 1:** Create a function that generates unique IDs.

```js
// Solution
function createIdGenerator() {
  let id = 0;
  return () => ++id;
}
const generateId = createIdGenerator();
console.log(generateId());  // 1
console.log(generateId());  // 2
```

**Exercise 2:** Create a function that multiplies by a fixed number.

```js
// Solution
function multiply(factor) {
  return (number) => number * factor;
}
const double = multiply(2);
const triple = multiply(3);
console.log(double(5));   // 10
console.log(triple(5));   // 15
```

**Exercise 3:** Implement a `once` function that only runs a function once.

```js
// Solution
function once(fn) {
  let called = false;
  let result;
  return (...args) => {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  };
}
const init = once(() => console.log("Initialized!"));
init();  // "Initialized!"
init();  // (nothing)
init();  // (nothing)
```

**Exercise 4:** Fix the classic loop closure problem.

```js
// Solution
for (let i = 1; i <= 5; i++) {
  setTimeout(() => console.log(i), i * 100);
}
// Prints: 1, 2, 3, 4, 5 (with let)
```

**Exercise 5:** Create a rate limiter using closures.

```js
// Solution
function rateLimiter(fn, limit) {
  let lastCall = 0;
  return (...args) => {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      return fn(...args);
    }
  };
}
const log = rateLimiter(() => console.log("Called"), 1000);
log();  // Runs
log();  // Ignored
setTimeout(log, 1000);  // Runs after 1 second
```

---

## Day 19: Error Handling

### Learning Goals
- try/catch/finally
- Custom errors
- Error handling patterns

### Exercises

**Exercise 1:** Create a function that validates a user object with custom errors.

```js
// Solution
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function validateUser(user) {
  if (!user.name) throw new ValidationError("Name is required", "name");
  if (!user.email) throw new ValidationError("Email is required", "email");
  if (!user.email.includes("@")) throw new ValidationError("Invalid email format", "email");
  if (user.age < 0 || user.age > 150) throw new ValidationError("Invalid age", "age");
}
```

**Exercise 2:** Write a safe JSON parser that returns a default on failure.

```js
// Solution
function safeJSONParse(str, defaultVal = null) {
  try {
    return JSON.parse(str);
  } catch {
    return defaultVal;
  }
}
console.log(safeJSONParse('{"name":"Alice"}'));  // { name: "Alice" }
console.log(safeJSONParse("invalid json"));      // null
```

**Exercise 3:** Handle specific error types differently.

```js
// Solution
async function handleApiCall() {
  try {
    return await fetchData();
  } catch (error) {
    if (error instanceof TypeError) {
      console.error("Network error - check connection");
    } else if (error instanceof ValidationError) {
      console.error(`Invalid data: ${error.field} - ${error.message}`);
    } else {
      console.error("Unexpected error:", error);
    }
    return null;
  }
}
```

**Exercise 4:** Create a `tryCatch` utility wrapper.

```js
// Solution
function tryCatch(fn) {
  return (...args) => {
    try {
      return [fn(...args), null];
    } catch (error) {
      return [null, error];
    }
  };
}
const safeDivide = tryCatch((a, b) => {
  if (b === 0) throw new Error("Division by zero");
  return a / b;
});
const [result, error] = safeDivide(10, 0);
if (error) console.error(error.message);
```

**Exercise 5:** Ensure cleanup happens even if an error occurs.

```js
// Solution
async function processFile(filename) {
  const file = await openFile(filename);
  try {
    const data = await file.read();
    return await transform(data);
  } catch (error) {
    console.error("Processing failed:", error);
    throw error;
  } finally {
    await file.close();  // Always runs
    console.log("File closed");
  }
}
```

---

## Day 20-21: Regular Expressions & Review

### Learning Goals
- Regex patterns and flags
- Common use cases
- Review all Week 3 concepts

### Regex Exercises

**Exercise 1:** Validate an email address.

```js
// Solution
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
console.log(isValidEmail("user@example.com"));  // true
console.log(isValidEmail("invalid"));            // false
```

**Exercise 2:** Extract all URLs from a text.

```js
// Solution
function extractUrls(text) {
  const urlRegex = /https?:\/\/[^\s]+/g;
  return text.match(urlRegex) || [];
}
console.log(extractUrls("Visit https://example.com and http://test.com"));
// ["https://example.com", "http://test.com"]
```

**Exercise 3:** Format a phone number (10 digits) as (XXX) XXX-XXXX.

```js
// Solution
function formatPhone(phone) {
  const cleaned = phone.replace(/\D/g, "");
  return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2-$3");
}
console.log(formatPhone("1234567890"));  // "(123) 456-7890"
```

**Exercise 4:** Check if a string contains only letters and spaces.

```js
// Solution
function isOnlyLetters(str) {
  return /^[a-zA-Z\s]+$/.test(str);
}
console.log(isOnlyLetters("Hello World"));  // true
console.log(isOnlyLetters("Hello123"));     // false
```

**Exercise 5:** Capitalize words and remove extra spaces in one go.

```js
// Solution
function cleanTitle(str) {
  return str
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, char => char.toUpperCase());
}
console.log(cleanTitle("  hello   world  "));  // "Hello World"
```

---

## Day 21: Week 3 Review & Mini Project

Build an API Data Manager that fetches and displays data:

```js
// Mini Project: API Data Manager
class DataManager {
  constructor(baseURL) {
    this.api = baseURL;
    this.data = null;
    this.error = null;
  }

  async fetchData(endpoint) {
    try {
      const res = await fetch(`${this.api}${endpoint}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this.data = await res.json();
      this.error = null;
    } catch (err) {
      this.error = err.message;
      this.data = null;
    }
    return this;
  }

  filter(predicate) {
    if (this.data && Array.isArray(this.data)) {
      this.data = this.data.filter(predicate);
    }
    return this;
  }

  sort(compareFn) {
    if (this.data && Array.isArray(this.data)) {
      this.data = [...this.data].sort(compareFn);
    }
    return this;
  }

  map(transformFn) {
    if (this.data && Array.isArray(this.data)) {
      this.data = this.data.map(transformFn);
    }
    return this;
  }

  getResult() {
    return { data: this.data, error: this.error };
  }
}

// Usage
async function main() {
  const manager = new DataManager("https://jsonplaceholder.typicode.com");
  const result = await manager
    .fetchData("/users")
    .filter(u => u.name.startsWith("C"))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(u => ({ name: u.name, email: u.email }));

  console.log(result.getResult());
}
main();
```

---

# WEEK 4: PROFESSIONAL (DETAILED)

## Day 22: DOM Manipulation

### Learning Goals
- Selecting elements
- Creating and modifying elements
- Attributes and classes

### Exercises

**Exercise 1:** Create a function that adds a paragraph to the page with given text.

```js
// Solution
function addParagraph(text) {
  const p = document.createElement("p");
  p.textContent = text;
  document.body.appendChild(p);
}
```

**Exercise 2:** Create a function that highlights all paragraphs on a page.

```js
// Solution
function highlightParagraphs() {
  document.querySelectorAll("p").forEach(p => {
    p.style.backgroundColor = "yellow";
    p.style.fontWeight = "bold";
  });
}
```

**Exercise 3:** Create a table from an array of objects.

```js
// Solution
function createTable(data) {
  const table = document.createElement("table");
  const headers = Object.keys(data[0]);
  const thead = table.createTHead();
  const headerRow = thead.insertRow();
  headers.forEach(h => {
    const th = document.createElement("th");
    th.textContent = h;
    headerRow.appendChild(th);
  });
  const tbody = table.createTBody();
  data.forEach(item => {
    const row = tbody.insertRow();
    headers.forEach(h => {
      const cell = row.insertCell();
      cell.textContent = item[h];
    });
  });
  return table;
}
```

**Exercise 4:** Build a simple counter UI.

```js
// Solution
function createCounter() {
  const div = document.createElement("div");
  let count = 0;
  div.innerHTML = `
    <h2>Count: <span id="count">0</span></h2>
    <button id="inc">+</button>
    <button id="dec">-</button>
    <button id="reset">Reset</button>
  `;
  div.querySelector("#inc").onclick = () => {
    document.getElementById("count").textContent = ++count;
  };
  div.querySelector("#dec").onclick = () => {
    document.getElementById("count").textContent = --count;
  };
  div.querySelector("#reset").onclick = () => {
    count = 0;
    document.getElementById("count").textContent = count;
  };
  return div;
}
document.body.appendChild(createCounter());
```

**Exercise 5:** Create a function that toggles a CSS class on an element.

```js
// Solution
function toggleClass(selector, className) {
  const el = document.querySelector(selector);
  if (el) el.classList.toggle(className);
}
```

---

## Day 23: Events

### Learning Goals
- Adding/removing event listeners
- Event object and propagation
- Event delegation

### Exercises

**Exercise 1:** Create a button that changes color when clicked.

```js
// Solution
const btn = document.createElement("button");
btn.textContent = "Click me";
btn.addEventListener("click", () => {
  const colors = ["red", "blue", "green", "purple", "orange"];
  btn.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
});
document.body.appendChild(btn);
```

**Exercise 2:** Implement a form with real-time validation.

```js
// Solution
const form = document.querySelector("#myForm");
const emailInput = form.querySelector("#email");
const errorSpan = form.querySelector("#emailError");

emailInput.addEventListener("input", (e) => {
  const value = e.target.value;
  if (value.length > 0 && !value.includes("@")) {
    errorSpan.textContent = "Invalid email address";
    errorSpan.style.color = "red";
  } else {
    errorSpan.textContent = "";
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  console.log("Form submitted:", Object.fromEntries(new FormData(form)));
});
```

**Exercise 3:** Use event delegation for a dynamic list.

```js
// Solution
const list = document.querySelector("#todo-list");
list.addEventListener("click", (e) => {
  if (e.target.matches(".delete-btn")) {
    e.target.closest("li").remove();
  }
  if (e.target.matches(".toggle-btn")) {
    e.target.closest("li").classList.toggle("completed");
  }
});
```

**Exercise 4:** Create a keyboard shortcut handler.

```js
// Solution
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key === "s") {
    e.preventDefault();
    console.log("Save shortcut triggered");
  }
  if (e.key === "Escape") {
    console.log("Close modal or cancel");
  }
  if (e.key === "?" && !e.ctrlKey && !e.metaKey) {
    console.log("Show keyboard shortcuts help");
  }
});
```

**Exercise 5:** Create a drag-and-drop element.

```js
// Solution
const draggable = document.querySelector("#draggable");
let isDragging = false;
let offsetX, offsetY;

draggable.addEventListener("mousedown", (e) => {
  isDragging = true;
  offsetX = e.clientX - draggable.getBoundingClientRect().left;
  offsetY = e.clientY - draggable.getBoundingClientRect().top;
  draggable.style.cursor = "grabbing";
});

document.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  draggable.style.left = `${e.clientX - offsetX}px`;
  draggable.style.top = `${e.clientY - offsetY}px`;
});

document.addEventListener("mouseup", () => {
  isDragging = false;
  draggable.style.cursor = "grab";
});
```

---

## Day 24: Browser Storage

### Learning Goals
- localStorage and sessionStorage
- Storing/retrieving complex data
- Storage patterns

### Exercises

**Exercise 1:** Save and restore a form's state across page reloads.

```js
// Solution
const form = document.querySelector("#myForm");
const formFields = form.querySelectorAll("input, textarea, select");

function saveFormState() {
  const state = {};
  formFields.forEach(field => {
    state[field.name] = field.value;
  });
  localStorage.setItem("formState", JSON.stringify(state));
}

function restoreFormState() {
  const saved = localStorage.getItem("formState");
  if (!saved) return;
  const state = JSON.parse(saved);
  formFields.forEach(field => {
    if (state[field.name]) {
      field.value = state[field.name];
    }
  });
}

formFields.forEach(field => {
  field.addEventListener("input", saveFormState);
});
restoreFormState();
```

**Exercise 2:** Implement a simple caching system.

```js
// Solution
const cache = {
  get(key) {
    const item = localStorage.getItem(key);
    if (!item) return null;
    const { data, expiry } = JSON.parse(item);
    if (expiry && Date.now() > expiry) {
      localStorage.removeItem(key);
      return null;
    }
    return data;
  },
  set(key, data, ttlMinutes = 5) {
    const item = {
      data,
      expiry: Date.now() + ttlMinutes * 60 * 1000
    };
    localStorage.setItem(key, JSON.stringify(item));
  },
  remove(key) { localStorage.removeItem(key); },
  clear() { localStorage.clear(); }
};
```

**Exercise 3:** Track page visits with sessionStorage.

```js
// Solution
const visits = parseInt(sessionStorage.getItem("pageVisits") || "0") + 1;
sessionStorage.setItem("pageVisits", visits.toString());
console.log(`You've visited this page ${visits} time(s) this session`);
```

**Exercise 4:** Create a theme preference that persists.

```js
// Solution
function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
}

function loadTheme() {
  const saved = localStorage.getItem("theme") || "light";
  setTheme(saved);
}

document.querySelector("#themeToggle").addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  setTheme(current === "dark" ? "light" : "dark");
});

loadTheme();
```

**Exercise 5:** Build a simple bookmark manager.

```js
// Solution
const bookmarkManager = {
  getAll() {
    return JSON.parse(localStorage.getItem("bookmarks") || "[]");
  },
  add(title, url) {
    const bookmarks = this.getAll();
    bookmarks.push({ id: Date.now(), title, url, createdAt: new Date().toISOString() });
    localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
    return bookmarks;
  },
  remove(id) {
    const bookmarks = this.getAll().filter(b => b.id !== id);
    localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
    return bookmarks;
  },
  search(query) {
    return this.getAll().filter(b =>
      b.title.toLowerCase().includes(query.toLowerCase()) ||
      b.url.toLowerCase().includes(query.toLowerCase())
    );
  }
};
```

---

## Day 25: Design Patterns

### Exercises

**Exercise 1:** Implement the Observer pattern for a simple notification system.

```js
// Solution
class NotificationSystem {
  constructor() {
    this.subscribers = {};
  }
  subscribe(event, callback) {
    if (!this.subscribers[event]) this.subscribers[event] = [];
    this.subscribers[event].push(callback);
    return () => this.unsubscribe(event, callback);
  }
  unsubscribe(event, callback) {
    if (!this.subscribers[event]) return;
    this.subscribers[event] = this.subscribers[event].filter(cb => cb !== callback);
  }
  emit(event, data) {
    if (!this.subscribers[event]) return;
    this.subscribers[event].forEach(cb => cb(data));
  }
}

const notifier = new NotificationSystem();
notifier.subscribe("user:login", user => console.log(`Welcome, ${user.name}!`));
notifier.emit("user:login", { name: "Alice" });
```

**Exercise 2:** Create a simple state manager (like mini-Redux).

```js
// Solution
function createStore(reducer, initialState) {
  let state = initialState;
  const listeners = [];
  return {
    getState() { return state; },
    dispatch(action) {
      state = reducer(state, action);
      listeners.forEach(l => l(state));
    },
    subscribe(listener) {
      listeners.push(listener);
      return () => {
        const index = listeners.indexOf(listener);
        if (index > -1) listeners.splice(index, 1);
      };
    }
  };
}

const counterReducer = (state = { count: 0 }, action) => {
  switch (action.type) {
    case "INCREMENT": return { count: state.count + 1 };
    case "DECREMENT": return { count: state.count - 1 };
    case "RESET": return { count: 0 };
    default: return state;
  }
};

const store = createStore(counterReducer, { count: 0 });
store.subscribe(state => console.log("State:", state));
store.dispatch({ type: "INCREMENT" });  // State: { count: 1 }
```

**Exercise 3:** Implement a fluent builder pattern.

```js
// Solution
class QueryBuilder {
  constructor() {
    this._select = ["*"];
    this._from = "";
    this._where = [];
    this._orderBy = "";
    this._limit = null;
  }
  select(fields) {
    this._select = Array.isArray(fields) ? fields : [fields];
    return this;
  }
  from(table) {
    this._from = table;
    return this;
  }
  where(condition) {
    this._where.push(condition);
    return this;
  }
  orderBy(field, direction = "ASC") {
    this._orderBy = `${field} ${direction}`;
    return this;
  }
  limit(n) {
    this._limit = n;
    return this;
  }
  build() {
    let query = `SELECT ${this._select.join(", ")} FROM ${this._from}`;
    if (this._where.length) query += ` WHERE ${this._where.join(" AND ")}`;
    if (this._orderBy) query += ` ORDER BY ${this._orderBy}`;
    if (this._limit) query += ` LIMIT ${this._limit}`;
    return query;
  }
}

const query = new QueryBuilder()
  .select(["id", "name", "email"])
  .from("users")
  .where("age > 18")
  .where("active = true")
  .orderBy("name")
  .limit(10)
  .build();
console.log(query);
// SELECT id, name, email FROM users WHERE age > 18 AND active = true ORDER BY name ASC LIMIT 10
```

**Exercise 4:** Create a proxy pattern for logging.

```js
// Solution
function createLoggingProxy(target) {
  return new Proxy(target, {
    get(obj, prop) {
      console.log(`Accessing property: ${prop}`);
      return obj[prop];
    },
    set(obj, prop, value) {
      console.log(`Setting property: ${prop} = ${value}`);
      obj[prop] = value;
      return true;
    }
  });
}
const user = createLoggingProxy({ name: "Alice" });
console.log(user.name);  // Logs: Accessing property: name
user.age = 30;           // Logs: Setting property: age = 30
```

**Exercise 5:** Implement a middleware pattern.

```js
// Solution
class MiddlewarePipeline {
  constructor() {
    this.middlewares = [];
  }
  use(fn) {
    this.middlewares.push(fn);
    return this;
  }
  async run(context) {
    let index = 0;
    const next = async () => {
      if (index < this.middlewares.length) {
        const middleware = this.middlewares[index++];
        await middleware(context, next);
      }
    };
    await next();
    return context;
  }
}

const pipeline = new MiddlewarePipeline();
pipeline.use(async (ctx, next) => {
  console.log("Middleware 1: start");
  ctx.data = "processed";
  await next();
  console.log("Middleware 1: end");
});
pipeline.use(async (ctx, next) => {
  console.log("Middleware 2: start");
  ctx.data += " further";
  await next();
  console.log("Middleware 2: end");
});
pipeline.run({}).then(ctx => console.log("Done:", ctx));
```

---

## Day 26: Performance Optimization

### Exercises

**Exercise 1:** Implement a debounced search input.

```js
// Solution
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const searchInput = document.querySelector("#search");
searchInput.addEventListener("input", debounce(async (e) => {
  const results = await fetch(`/api/search?q=${e.target.value}`);
  displayResults(await results.json());
}, 300));
```

**Exercise 2:** Implement a throttled scroll handler.

```js
// Solution
function throttle(fn, limit) {
  let waiting = false;
  return (...args) => {
    if (!waiting) {
      fn(...args);
      waiting = true;
      setTimeout(() => { waiting = false; }, limit);
    }
  };
}

window.addEventListener("scroll", throttle(() => {
  console.log("Scroll position:", window.scrollY);
  // Update UI, load more content, etc.
}, 200));
```

**Exercise 3:** Memoize an expensive computation.

```js
// Solution
function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
}

const expensiveCalculation = memoize((n) => {
  console.log("Computing...");
  let result = 0;
  for (let i = 0; i <= n; i++) result += i;
  return result;
});

console.log(expensiveCalculation(1000000));  // Computes
console.log(expensiveCalculation(1000000));  // Returns from cache
```

**Exercise 4:** Use DocumentFragment for bulk DOM updates.

```js
// Solution
function createList(items) {
  const fragment = document.createDocumentFragment();
  items.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    fragment.appendChild(li);
  });
  const ul = document.createElement("ul");
  ul.appendChild(fragment);
  return ul;
}
document.body.appendChild(createList(["A", "B", "C"]));
```

**Exercise 5:** Virtual scroll implementation (basic).

```js
// Solution
class VirtualScroller {
  constructor(container, items, itemHeight = 50) {
    this.container = container;
    this.items = items;
    this.itemHeight = itemHeight;
    this.visibleCount = Math.ceil(container.clientHeight / itemHeight) + 2;
    this.container.style.overflow = "auto";
    this.container.style.position = "relative";
    this.container.addEventListener("scroll", () => this.render());
    this.render();
  }
  render() {
    const scrollTop = this.container.scrollTop;
    const startIndex = Math.floor(scrollTop / this.itemHeight);
    const endIndex = Math.min(startIndex + this.visibleCount, this.items.length);
    this.container.innerHTML = "";
    this.container.style.height = `${this.items.length * this.itemHeight}px`;
    const fragment = document.createDocumentFragment();
    for (let i = startIndex; i < endIndex; i++) {
      const div = document.createElement("div");
      div.textContent = `${i}: ${this.items[i]}`;
      div.style.position = "absolute";
      div.style.top = `${i * this.itemHeight}px`;
      div.style.height = `${this.itemHeight}px`;
      fragment.appendChild(div);
    }
    this.container.appendChild(fragment);
  }
}
```

---

## Day 27-28: Capstone Project

Build a complete **Notes Application** with all features:

```js
// Capstone Project: Notes Application
class NotesApp {
  constructor() {
    this.notes = this.load();
    this.render();
    this.bindEvents();
  }

  load() {
    try {
      return JSON.parse(localStorage.getItem("notes-app")) || [];
    } catch {
      return [];
    }
  }

  save() {
    localStorage.setItem("notes-app", JSON.stringify(this.notes));
  }

  add(note) {
    this.notes.push({
      id: Date.now(),
      ...note,
      pinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    this.save();
    this.render();
  }

  update(id, updates) {
    const note = this.notes.find(n => n.id === id);
    if (note) {
      Object.assign(note, updates, { updatedAt: new Date().toISOString() });
      this.save();
      this.render();
    }
  }

  delete(id) {
    this.notes = this.notes.filter(n => n.id !== id);
    this.save();
    this.render();
  }

  togglePin(id) {
    const note = this.notes.find(n => n.id === id);
    if (note) {
      note.pinned = !note.pinned;
      this.save();
      this.render();
    }
  }

  search(query) {
    return this.notes.filter(n =>
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.content.toLowerCase().includes(query.toLowerCase())
    );
  }

  getSorted() {
    return [...this.notes].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });
  }

  render(filtered = null) {
    const container = document.getElementById("notes-container");
    if (!container) return;
    const items = filtered || this.getSorted();
    const fragment = document.createDocumentFragment();
    items.forEach(note => {
      const div = document.createElement("div");
      div.className = `note-card ${note.pinned ? "pinned" : ""}`;
      div.innerHTML = `
        <h3>${note.title}</h3>
        <p>${note.content}</p>
        <small>${new Date(note.createdAt).toLocaleDateString()}</small>
        <div class="actions">
          <button data-action="pin">${note.pinned ? "Unpin" : "Pin"}</button>
          <button data-action="edit">Edit</button>
          <button data-action="delete">Delete</button>
        </div>
      `;
      div.querySelectorAll("[data-action]").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const action = btn.dataset.action;
          if (action === "pin") this.togglePin(note.id);
          if (action === "delete") this.delete(note.id);
          if (action === "edit") this.showEditForm(note);
        });
      });
      fragment.appendChild(div);
    });
    container.innerHTML = "";
    container.appendChild(fragment);
  }

  bindEvents() {
    const form = document.getElementById("note-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = form.querySelector("#note-title").value.trim();
        const content = form.querySelector("#note-content").value.trim();
        if (title && content) {
          this.add({ title, content });
          form.reset();
        }
      });
    }

    const search = document.getElementById("search-notes");
    if (search) {
      const debouncedSearch = debounce((e) => {
        const query = e.target.value.trim();
        if (query) {
          this.render(this.search(query));
        } else {
          this.render();
        }
      }, 300);
      search.addEventListener("input", debouncedSearch);
    }
  }
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  new NotesApp();
});
```

---

## Congratulations! You've Completed All 28 Days!

### What You've Achieved
- **Week 1**: Variables, data types, operators, control flow, arrays, loops, functions
- **Week 2**: Objects, classes, array methods (map/filter/reduce), string methods, destructuring
- **Week 3**: Promises, async/await, fetch API, closures, error handling, regular expressions
- **Week 4**: DOM manipulation, events, browser storage, design patterns, performance optimization

### Next Steps
1. **Build real projects** - Apply what you've learned
2. **Learn a framework** - React, Vue, or Angular
3. **Explore Node.js** - JavaScript on the server
4. **Master TypeScript** - Type-safe JavaScript
5. **Contribute to open source** - GitHub projects

### Keep Learning!
- Practice daily (even 15 minutes)
- Build something every week
- Read other people's code
- Never stop coding!

---

*You've put in the work. Now go build something amazing.*
