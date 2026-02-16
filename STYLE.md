Here you can document your coding standards and conventions. This includes decisions about naming, style guides, etc.
---
## 1. General Principles
- Write code for humans first, computers second.
- Prefer readability over clever or overly compact solutions.
- Follow the principle of least surprise — code should behave as expected.
- Favor simple and maintainable solutions over premature optimization.
- Consistency across the codebase is more important than personal style.

---

## 2. Naming Conventions

### Variables
- Use descriptive, meaningful names.
- Avoid unclear abbreviations.
- Use `camelCase`.

Example:
```java
int totalScore;
String userEmail;
```
### Methods / Functions
- Use verbs or verb phrases that describe behavior.
- Method names should clearly indicate intent.

Example:
```java
    calculateAverage()
    fetchUserData()
    validateInput()
```

### Classes
- Use `PascalCase`.
- Class names should be nouns.

Example:
```java
    UserService
    OrderController
    DatabaseManager
```
### Constants
- Use uppercase letters with underscores: `UPPER_SNAKE_CASE`.

Example:
```java
    MAX_RETRY_COUNT
    DEFAULT_TIMEOUT
```

---
## 3. Formatting and Layout
- Use **4 spaces** for indentation.
- Limit line length to approximately **100–120 characters**.
- Use one statement per line.
- Use whitespace to separate logical sections of code.
- Remove trailing whitespace.

Example:
```java
    if (user.isActive()) {
        processUser(user);
    }
```
---

## 4. Braces and Control Structures
- Opening braces appear on the same line.
- Always use braces, even for single-line statements.

Example:
```java
    if (condition) {
        executeTask();
    }
```
---

## 5. Comments and Documentation

### General Rules
- Comments should explain **why**, not **what**.
- Avoid redundant or obvious comments.
- Keep comments up to date with code changes.

### Function Documentation
Functions should include:
- Purpose of the function
- Parameters
- Return values (if applicable)
- Important edge cases or assumptions

---

## 6. Function Design
- Functions should perform a single responsibility.
- Keep functions short and focused.
- Avoid deep nesting; extract helper methods when necessary.
- Prefer clear logic over compact expressions.

---

## 7. Error Handling
- Handle errors explicitly.
- Provide meaningful error messages.
- Avoid silent failures.
- Do not use exceptions for normal control flow.

---