/**
 * Technical Question Bank for Student Skill Assessments
 * Provides domain-specific MCQs (20 questions per skill), dynamic resume distribution, and secure answer evaluation.
 */

const PASSING_SCORE_PERCENTAGE = 70;
const TOTAL_ASSESSMENT_QUESTIONS = 20;

const QUESTION_BANK = {
  python: [
    { id: 'py_1', question: 'Which of the following data types in Python is immutable?', options: ['List', 'Dictionary', 'Tuple', 'Set'], correctAnswer: 2, explanation: 'Tuples in Python are immutable sequences; once created, their elements cannot be modified.' },
    { id: 'py_2', question: 'What is the output of `type(lambda x: x + 1)` in Python?', options: ['<class "function">', '<class "lambda">', '<class "generator">', '<class "expression">'], correctAnswer: 0, explanation: 'In Python, anonymous functions created with `lambda` are instances of `<class "function">`.' },
    { id: 'py_3', question: 'Which Python keyword is used to create a generator function?', options: ['return', 'yield', 'generate', 'async'], correctAnswer: 1, explanation: 'The `yield` keyword pauses function execution and returns a generator iterator value.' },
    { id: 'py_4', question: 'What is the average time complexity of looking up a key in a Python dictionary?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'], correctAnswer: 2, explanation: 'Python dictionaries are hash tables providing average O(1) key lookup.' },
    { id: 'py_5', question: 'Which built-in module is commonly used in Python for regular expressions?', options: ['regex', 're', 'string', 'pyregex'], correctAnswer: 1, explanation: 'The standard built-in regular expression module in Python is `re`.' },
    { id: 'py_6', question: 'What does the `*args` parameter in a Python function definition allow?', options: ['Passing keyword arguments', 'Passing arbitrary number of positional arguments', 'Enforcing type checks', 'Returning multiple values'], correctAnswer: 1, explanation: '`*args` collects extra positional arguments into a tuple.' },
    { id: 'py_7', question: 'What is the result of `bool([])` in Python?', options: ['True', 'False', 'None', 'TypeError'], correctAnswer: 1, explanation: 'Empty containers (lists, tuples, dicts, strings) evaluate to False in boolean context.' },
    { id: 'py_8', question: 'How is memory managed in Python?', options: ['Manual malloc and free', 'Reference counting and garbage collection', 'Stack allocation only', 'Explicit pointers'], correctAnswer: 1, explanation: 'Python utilizes automatic reference counting combined with a generational cyclic garbage collector.' },
    { id: 'py_9', question: 'What will `[x**2 for x in range(4)]` produce?', options: ['[1, 4, 9, 16]', '[0, 1, 4, 9]', '[0, 2, 4, 6]', '[1, 2, 3, 4]'], correctAnswer: 1, explanation: 'Range(4) produces 0, 1, 2, 3. Squared values are 0, 1, 4, 9.' },
    { id: 'py_10', question: 'Which dunder method is invoked by the `len()` function in Python?', options: ['__size__', '__count__', '__len__', '__length__'], correctAnswer: 2, explanation: 'Calling `len(obj)` internally invokes `obj.__len__()`.' },
    { id: 'py_11', question: 'What is the purpose of the `with` statement in Python?', options: ['To create loops', 'To manage context and ensure resource cleanup', 'To define global variables', 'To speed up execution'], correctAnswer: 1, explanation: 'The `with` statement is used with context managers to automatically handle setup and teardown like closing files.' },
    { id: 'py_12', question: 'Which of the following is NOT a valid set operation in Python?', options: ['union()', 'intersection()', 'difference()', 'index()'], correctAnswer: 3, explanation: 'Sets are unordered collections and do not support indexing or the `index()` method.' },
    { id: 'py_13', question: 'What does the `@staticmethod` decorator do in a Python class?', options: ['Prevents method overriding', 'Defines a method that does not receive an implicit first argument (self/cls)', 'Makes the method private', 'Caches return values'], correctAnswer: 1, explanation: '`@staticmethod` defines a method bound to the class namespace without implicit self or cls references.' },
    { id: 'py_14', question: 'What is a shallow copy vs a deep copy in Python?', options: ['Shallow copies duplicate child objects; deep copies do not', 'Shallow copies copy references of nested objects; deep copies clone recursively', 'There is no difference in Python', 'Deep copy only applies to primitive numbers'], correctAnswer: 1, explanation: 'A shallow copy constructs a new compound object but inserts references into it; deep copy recursively duplicates nested objects.' },
    { id: 'py_15', question: 'What does the Global Interpreter Lock (GIL) in CPython do?', options: ['Prevents memory leaks', 'Ensures only one thread executes Python bytecode at a time', 'Locks files during reading', 'Enforces strict types'], correctAnswer: 1, explanation: 'The CPython GIL prevents multiple native threads from executing Python bytecodes concurrently.' },
    { id: 'py_16', question: 'What is the output of `"hello".find("z")` in Python?', options: ['-1', 'False', 'None', 'ValueError'], correctAnswer: 0, explanation: '`str.find()` returns -1 if the substring is not found, unlike `str.index()` which raises ValueError.' },
    { id: 'py_17', question: 'Which operator is used for matrix multiplication in Python 3.5+?', options: ['*', '**', '@', '&'], correctAnswer: 2, explanation: 'The `@` operator is reserved for matrix multiplication in NumPy and Python 3.5+.' },
    { id: 'py_18', question: 'What does `__init__` represent in a Python class?', options: ['Class destructor', 'Instance constructor / initializer', 'Module import hook', 'Class static factory'], correctAnswer: 1, explanation: '`__init__` initializes the newly created instance of a class.' },
    { id: 'py_19', question: 'What does the `zip()` function do in Python?', options: ['Compresses files to .zip', 'Pairs corresponding elements from multiple iterables into tuples', 'Sorts elements alphabetically', 'Filters falsy elements'], correctAnswer: 1, explanation: '`zip()` takes iterables and aggregates corresponding elements in tuples.' },
    { id: 'py_20', question: 'What exception is raised when trying to access a non-existent dictionary key directly via `dict[key]`?', options: ['IndexError', 'KeyError', 'AttributeError', 'ValueError'], correctAnswer: 1, explanation: 'Direct indexing on a dictionary with an absent key raises a `KeyError`.' }
  ],

  javascript: [
    { id: 'js_1', question: 'What is the result of `typeof null` in JavaScript?', options: ['"null"', '"undefined"', '"object"', '"boolean"'], correctAnswer: 2, explanation: 'Due to a historical bug in JavaScript that remains for backward compatibility, `typeof null` returns `"object"`.' },
    { id: 'js_2', question: 'Which statement accurately describes JavaScript execution?', options: ['Multi-threaded with parallel call stacks', 'Single-threaded with an asynchronous event loop', 'Purely synchronous without background tasks', 'Compiled directly to machine code ahead of time'], correctAnswer: 1, explanation: 'JavaScript runs in a single-threaded runtime utilizing an event loop and task queues for non-blocking I/O.' },
    { id: 'js_3', question: 'What is the difference between `==` and `===` in JavaScript?', options: ['`==` compares values with type coercion; `===` compares value and type without coercion', '`===` compares memory references only; `==` compares primitive values', '`==` is strictly for strings; `===` is for numbers and objects', 'There is no functional difference'], correctAnswer: 0, explanation: '`==` performs abstract equality with implicit type conversion, whereas `===` performs strict equality.' },
    { id: 'js_4', question: 'Which method creates a new array populated with the results of calling a provided function on every element?', options: ['forEach()', 'map()', 'filter()', 'reduce()'], correctAnswer: 1, explanation: '`Array.prototype.map()` creates a new array with the results of invoking the callback on each element.' },
    { id: 'js_5', question: 'How do you define a block-scoped variable in modern ECMAScript?', options: ['var', 'let / const', 'global', 'scope'], correctAnswer: 1, explanation: '`let` and `const` provide block scoping (within `{}`), avoiding the function-scoped hoisting behavior of `var`.' },
    { id: 'js_6', question: 'What is a Closure in JavaScript?', options: ['A function bundled together with references to its surrounding lexical environment', 'A method to terminate event loops', 'An object without prototypes', 'A synchronous file lock'], correctAnswer: 0, explanation: 'A closure is the combination of a function bundled together with references to its lexical scope.' },
    { id: 'js_7', question: 'What does `Promise.all()` do?', options: ['Returns the first resolved promise', 'Returns a single promise that resolves when all input promises have resolved', 'Runs promises sequentially', 'Cancels all pending promises'], correctAnswer: 1, explanation: '`Promise.all` waits for all promises to resolve or rejects immediately if any promise rejects.' },
    { id: 'js_8', question: 'What is the output of `0.1 + 0.2 === 0.3` in JavaScript?', options: ['true', 'false', 'undefined', 'NaN'], correctAnswer: 1, explanation: 'Due to IEEE 754 floating point precision limits, `0.1 + 0.2` equals `0.30000000000000004`, resulting in `false`.' },
    { id: 'js_9', question: 'Which keyword prevents an object from having new properties added and marks existing properties as non-configurable?', options: ['Object.freeze()', 'Object.seal()', 'Object.preventExtensions()', 'Object.lock()'], correctAnswer: 0, explanation: '`Object.freeze()` makes an object completely immutable by making properties read-only and non-configurable.' },
    { id: 'js_10', question: 'What is the difference between Arrow Functions and regular functions regarding `this`?', options: ['Arrow functions do not bind their own `this`; they retain the `this` value of enclosing lexical context', 'Arrow functions create their own dynamic `this`', 'Regular functions cannot access `this`', 'There is no difference'], correctAnswer: 0, explanation: 'Arrow functions have lexical `this` scoping, inheriting `this` from the enclosing execution context.' },
    { id: 'js_11', question: 'What does the spread operator `...` do when used on an object?', options: ['Deletes properties', 'Copies enumerable own properties from one object to another', 'Freezes object mutation', 'Converts object to array'], correctAnswer: 1, explanation: 'Object spread `{...obj}` shallow copies enumerable own properties.' },
    { id: 'js_12', question: 'What will `typeof NaN` return in JavaScript?', options: ['"number"', '"nan"', '"undefined"', '"object"'], correctAnswer: 0, explanation: '`NaN` (Not a Number) is a special numeric value whose type is `"number"`.' },
    { id: 'js_13', question: 'Which array method tests whether at least one element in the array passes the test implemented by the provided function?', options: ['every()', 'some()', 'find()', 'includes()'], correctAnswer: 1, explanation: '`Array.prototype.some()` returns true if at least one element satisfies the callback condition.' },
    { id: 'js_14', question: 'What is event delegation in the browser DOM?', options: ['Attaching an event listener to a parent element to handle events on its children via bubbling', 'Passing events to web workers', 'Delegating server events to client', 'Disabling browser default events'], correctAnswer: 0, explanation: 'Event delegation leverages event bubbling to handle events at a common ancestor level.' },
    { id: 'js_15', question: 'What will `JSON.stringify()` do with function properties in an object?', options: ['Serialize them as strings', 'Omit / ignore them', 'Throw a TypeError', 'Convert them to null'], correctAnswer: 1, explanation: '`JSON.stringify()` omits function properties and `undefined` values during serialization.' },
    { id: 'js_16', question: 'What does the `async` keyword in front of a function declaration ensure?', options: ['The function runs on a separate thread', 'The function automatically returns a Promise', 'The function executes synchronously', 'The function cannot throw errors'], correctAnswer: 1, explanation: 'An `async` function always returns a promise resolving to the function return value.' },
    { id: 'js_17', question: 'Which collection in JavaScript stores unique values of any type?', options: ['Map', 'Set', 'WeakMap', 'Array'], correctAnswer: 1, explanation: '`Set` objects are collections of unique values.' },
    { id: 'js_18', question: 'What is the purpose of `Object.assign()`?', options: ['To clone or merge properties from source objects to a target object', 'To assign types to variables', 'To delete duplicate keys', 'To convert arrays to maps'], correctAnswer: 0, explanation: '`Object.assign(target, ...sources)` copies own enumerable properties to the target object.' },
    { id: 'js_19', question: 'What does `Array.prototype.reduce()` return?', options: ['Always an array', 'A single accumulated value resulting from the reducer function', 'A boolean flag', 'A copy of the original array'], correctAnswer: 1, explanation: '`reduce()` executes a reducer function on each element resulting in a single output value.' },
    { id: 'js_20', question: 'What will `Boolean("false")` evaluate to in JavaScript?', options: ['false', 'true', 'null', 'undefined'], correctAnswer: 1, explanation: 'Any non-empty string in JavaScript is truthy, so `Boolean("false")` evaluates to `true`.' }
  ],

  sql: [
    { id: 'sql_1', question: 'Which SQL clause is used to filter aggregated group records?', options: ['WHERE', 'HAVING', 'GROUP BY', 'ORDER BY'], correctAnswer: 1, explanation: 'The `HAVING` clause filters rows after aggregation, whereas `WHERE` filters before aggregation.' },
    { id: 'sql_2', question: 'What does an `INNER JOIN` between Table A and Table B return?', options: ['All rows from Table A and Table B', 'Only records that have matching values in both tables', 'All rows from Table A with matching rows from Table B', 'Rows with null foreign keys only'], correctAnswer: 1, explanation: '`INNER JOIN` selects records that have matching values in both tables.' },
    { id: 'sql_3', question: 'Which SQL constraint uniquely identifies each record in a database table?', options: ['FOREIGN KEY', 'CHECK', 'PRIMARY KEY', 'DEFAULT'], correctAnswer: 2, explanation: 'A `PRIMARY KEY` uniquely identifies each record and cannot contain NULL values.' },
    { id: 'sql_4', question: 'What is the purpose of database normalization (e.g., 1NF, 2NF, 3NF)?', options: ['To increase database file size', 'To reduce data redundancy and improve data integrity', 'To encrypt sensitive columns', 'To bypass index lookups'], correctAnswer: 1, explanation: 'Normalization organizes data to reduce redundancy and eliminate undesirable update anomalies.' },
    { id: 'sql_5', question: 'Which SQL statement is used to remove all records from a table while keeping the table structure intact?', options: ['DROP TABLE', 'TRUNCATE TABLE', 'REMOVE ALL', 'ALTER TABLE'], correctAnswer: 1, explanation: '`TRUNCATE TABLE` removes all rows from a table quickly while retaining table structure.' },
    { id: 'sql_6', question: 'What is an index in a relational database primarily used for?', options: ['To enforce foreign key relationships', 'To speed up data retrieval operations', 'To compress text columns', 'To backup tables'], correctAnswer: 1, explanation: 'Indexes create lookup structures (typically B-Trees) that accelerate `SELECT` queries.' },
    { id: 'sql_7', question: 'What is the difference between `UNION` and `UNION ALL` in SQL?', options: ['`UNION` removes duplicate rows; `UNION ALL` includes all duplicates', '`UNION` works only with numbers', '`UNION ALL` is slower than `UNION`', 'There is no difference'], correctAnswer: 0, explanation: '`UNION` eliminates duplicate records from the combined result sets; `UNION ALL` preserves duplicates.' },
    { id: 'sql_8', question: 'What does the ACID acronym stand for in database transaction processing?', options: ['Access, Control, Index, Data', 'Atomicity, Consistency, Isolation, Durability', 'Algorithm, Cache, Iteration, Disk', 'Async, Concurrency, Integrity, Distribution'], correctAnswer: 1, explanation: 'ACID guarantees Atomicity, Consistency, Isolation, and Durability for database transactions.' },
    { id: 'sql_9', question: 'Which aggregate function calculates the total number of non-null values in a column?', options: ['SUM()', 'COUNT()', 'TOTAL()', 'AVG()'], correctAnswer: 1, explanation: '`COUNT(column)` returns the count of non-NULL values in the specified column.' },
    { id: 'sql_10', question: 'What does a `LEFT JOIN` return?', options: ['Only records in the left table with no match', 'All records from the left table, and matched records from the right table', 'Only matching records', 'Cartesian product of both tables'], correctAnswer: 1, explanation: '`LEFT JOIN` returns all rows from the left table and matched rows from the right table (NULL if no match).' },
    { id: 'sql_11', question: 'Which SQL keyword is used to sort the result-set in descending order?', options: ['DESC', 'ASC', 'SORT', 'ORDER DOWN'], correctAnswer: 0, explanation: '`DESC` sorts values in descending (largest to smallest) order.' },
    { id: 'sql_12', question: 'What is a SQL View?', options: ['A virtual table based on the result-set of an SQL statement', 'A physical table on SSD', 'A graphical user interface tool', 'A database index'], correctAnswer: 0, explanation: 'A view is a virtual table containing rows and columns defined by a query.' },
    { id: 'sql_13', question: 'Which command is used to add a new column to an existing table in SQL?', options: ['UPDATE TABLE ADD', 'ALTER TABLE ADD COLUMN', 'INSERT COLUMN', 'MODIFY TABLE'], correctAnswer: 1, explanation: '`ALTER TABLE table_name ADD COLUMN column_name datatype` adds a new column.' },
    { id: 'sql_14', question: 'What is SQL Injection?', options: ['A method to speed up queries', 'A security vulnerability where malicious SQL code is executed via user input', 'A database replication tool', 'Automatic schema migration'], correctAnswer: 1, explanation: 'SQL Injection occurs when untrusted user input is concatenated directly into SQL queries without parameterization.' },
    { id: 'sql_15', question: 'How do you prevent SQL injection in backend database queries?', options: ['Using string concatenation', 'Using parameterized queries / prepared statements', 'Disabling database passwords', 'Increasing database cache size'], correctAnswer: 1, explanation: 'Parameterized queries separate SQL code from user data, preventing injection.' },
    { id: 'sql_16', question: 'What does the `COALESCE()` function do in SQL?', options: ['Concatenates two strings', 'Returns the first non-null expression among its arguments', 'Converts text to uppercase', 'Calculates average deviation'], correctAnswer: 1, explanation: '`COALESCE(val1, val2, ...)` evaluates arguments in order and returns the current value of the first non-null expression.' },
    { id: 'sql_17', question: 'What is a Composite Key in SQL?', options: ['A key with encrypted value', 'A primary key consisting of two or more columns', 'A temporary primary key', 'A foreign key pointing to itself'], correctAnswer: 1, explanation: 'A composite key is a primary key made up of multiple columns.' },
    { id: 'sql_18', question: 'What is a foreign key in relational databases?', options: ['A primary key in another table used to establish a link between data', 'A key imported from an external CSV', 'A unique index on numbers', 'A column that cannot be indexed'], correctAnswer: 0, explanation: 'A foreign key refers to a primary key in another table to enforce referential integrity.' },
    { id: 'sql_19', question: 'Which keyword is used to eliminate duplicate records from a `SELECT` query?', options: ['UNIQUE', 'DISTINCT', 'DIFFERENT', 'ISOLATE'], correctAnswer: 1, explanation: '`SELECT DISTINCT column FROM table` filters out duplicate rows.' },
    { id: 'sql_20', question: 'What happens during a database `ROLLBACK`?', options: ['Changes in the current transaction are permanently saved', 'All modifications made in the current uncommitted transaction are undone', 'The database schema is deleted', 'Indexes are rebuilt'], correctAnswer: 1, explanation: '`ROLLBACK` reverts all database changes made since the start of the current uncommitted transaction.' }
  ],

  react: [
    { id: 'react_1', question: 'What is the purpose of the `useEffect` hook in React functional components?', options: ['To create global application state', 'To perform side effects (data fetching, subscriptions, DOM mutations)', 'To directly manipulate the real DOM synchronously', 'To compile JSX to native binary'], correctAnswer: 1, explanation: '`useEffect` lets functional components perform side effects in response to lifecycle events and dependency changes.' },
    { id: 'react_2', question: 'What is the Virtual DOM in React?', options: ['A direct copy of browser memory', 'A lightweight in-memory representation of the real DOM used for reconciliation', 'A server-side database cache', 'A CSS styling framework'], correctAnswer: 1, explanation: 'The Virtual DOM is an in-memory representation of UI updated by React and reconciled via diffing.' },
    { id: 'react_3', question: 'Why should list items in React have a unique `key` prop?', options: ['To style elements with CSS', 'To help React identify which items have changed, added, or removed during reconciliation', 'To enable drag-and-drop', 'Keys are purely optional documentation'], correctAnswer: 1, explanation: '`key` props give elements a stable identity, allowing React to optimize re-renders.' },
    { id: 'react_4', question: 'How do you pass data from a parent component to a child component in React?', options: ['Using State', 'Using Props', 'Using Reducers', 'Using LocalStorage'], correctAnswer: 1, explanation: 'Props (properties) are passed downwards from parent components to children.' },
    { id: 'react_5', question: 'What does the `useMemo` hook do?', options: ['Memoizes a computed value to avoid expensive calculations on every render', 'Creates a reference to a DOM node', 'Triggers component re-renders', 'Fetches API data asynchronously'], correctAnswer: 0, explanation: '`useMemo` returns a memoized value that only recalculates when dependencies change.' },
    { id: 'react_6', question: 'What does the `useCallback` hook do in React?', options: ['Memoizes a callback function definition between renders', 'Calls an API endpoint', 'Creates state in class components', 'Destroys component DOM nodes'], correctAnswer: 0, explanation: '`useCallback` caches a function definition between renders unless its dependencies change.' },
    { id: 'react_7', question: 'What is React Context used for?', options: ['To share state across the component tree without passing props through every level', 'To manage database connections', 'To execute WebAssembly', 'To replace HTML tags'], correctAnswer: 0, explanation: 'Context provides a way to pass data through the component tree without manual prop drilling.' },
    { id: 'react_8', question: 'What is the rule of React Hooks regarding their placement?', options: ['Hooks can be placed inside loops and conditions', 'Hooks must only be called at the top level of React functions', 'Hooks must be called inside event handlers only', 'Hooks must be called after return statements'], correctAnswer: 1, explanation: 'Hooks must be called at the top level to guarantee they are called in the exact same order on every render.' },
    { id: 'react_9', question: 'What does `useRef` return in React?', options: ['A state variable that triggers re-renders', 'A mutable ref object whose `.current` property persists across renders without causing re-renders', 'A read-only snapshot of props', 'A promise resolving to DOM elements'], correctAnswer: 1, explanation: '`useRef` returns a mutable object whose `.current` property persists across renders without triggering a re-render.' },
    { id: 'react_10', question: 'What is a controlled component in React form handling?', options: ['A component whose form data is handled by the DOM itself', 'A component whose input value is controlled by React component state', 'A component that cannot be edited', 'A component rendered by server only'], correctAnswer: 1, explanation: 'In a controlled component, form input state is driven by React state.' },
    { id: 'react_11', question: 'What does React.Fragment (`<>...</>`) allow you to do?', options: ['Group a list of children without adding extra nodes to the DOM', 'Fragment components into threads', 'Cache images in memory', 'Compile JSX faster'], correctAnswer: 0, explanation: 'Fragments let you group a list of children without adding extra wrapping nodes like `<div>`.' },
    { id: 'react_12', question: 'What is the purpose of React Error Boundaries?', options: ['To catch JavaScript errors anywhere in their child component tree and display fallback UI', 'To validate form inputs', 'To catch 404 HTTP errors on backend', 'To prevent network timeouts'], correctAnswer: 0, explanation: 'Error Boundaries are components that catch JS errors anywhere in their child tree and display fallback UI.' },
    { id: 'react_13', question: 'When does the cleanup function returned by `useEffect` run?', options: ['Before the component unmounts and before re-running the effect due to dependency change', 'Only on initial page load', 'After every state change regardless of dependencies', 'Never unless explicitly called'], correctAnswer: 0, explanation: 'The cleanup function runs when the component unmounts and before re-running the effect on dependency change.' },
    { id: 'react_14', question: 'What is JSX in React?', options: ['A syntax extension to JavaScript that looks similar to HTML', 'A separate programming language compiled to C', 'A database query format', 'A CSS preprocessor'], correctAnswer: 0, explanation: 'JSX is a syntax extension for JavaScript that produces React elements.' },
    { id: 'react_15', question: 'What does `useReducer` provide in React?', options: ['An alternative to `useState` for managing complex state logic with actions and reducers', 'A tool to reduce bundle size', 'A tool to minify CSS', 'A memory cleaner'], correctAnswer: 0, explanation: '`useReducer` is usually preferable to `useState` when you have complex state logic involving multiple sub-values.' },
    { id: 'react_16', question: 'What is React StrictMode (`<React.StrictMode>`) used for?', options: ['To enforce type safety in runtime', 'To highlight potential problems in an application and double-invoke effects in development', 'To restrict CSS styles', 'To prevent unauthorized logins'], correctAnswer: 1, explanation: 'StrictMode helps find common bugs in development by running effects twice and warning about deprecated APIs.' },
    { id: 'react_17', question: 'How do you lazy-load a React component?', options: ['React.lazy() along with Suspense', 'window.lazyLoad()', 'import.lazy()', 'useEffect() with timer'], correctAnswer: 0, explanation: '`React.lazy` combined with `Suspense` allows dynamic import and code splitting of components.' },
    { id: 'react_18', question: 'What is prop drilling in React applications?', options: ['Passing props deeply down through components that do not need them just to reach a child', 'Drilling into DOM trees', 'Injecting props via backend', 'Validating props with TypeScript'], correctAnswer: 0, explanation: 'Prop drilling refers to the process of passing props down multiple layers of components.' },
    { id: 'react_19', question: 'What does `React.memo` do for functional components?', options: ['Memoizes the rendered output to skip re-rendering if props have not changed', 'Memoizes state in local storage', 'Memoizes fetch requests', 'Compiles component to web component'], correctAnswer: 0, explanation: '`React.memo` is a higher-order component that skips re-rendering when props remain shallowly equal.' },
    { id: 'react_20', question: 'How should state be updated when the next state depends on the previous state in React?', options: ['Direct mutation e.g. `state++`', 'Using functional state update e.g. `setCount(prev => prev + 1)`', 'Using `forceUpdate()`', 'Assigning to `this.state`'], correctAnswer: 1, explanation: 'Passing a updater function to `setState` ensures you work with the most up-to-date state value.' }
  ],

  machine_learning: [
    { id: 'ml_1', question: 'What is the primary difference between Supervised and Unsupervised Learning?', options: ['Supervised learning uses labeled training data; Unsupervised learning uses unlabeled data', 'Supervised learning requires GPU; Unsupervised does not', 'Supervised learning is only for text classification', 'Unsupervised learning always achieves 100% accuracy'], correctAnswer: 0, explanation: 'Supervised learning algorithms learn mappings from labeled input-output pairs; unsupervised discovers patterns in unlabeled data.' },
    { id: 'ml_2', question: 'What problem occurs when a model learns the training data and noise too well, failing to generalize to unseen test data?', options: ['Underfitting', 'Overfitting', 'High bias', 'Feature collapse'], correctAnswer: 1, explanation: 'Overfitting occurs when a model captures noise and idiosyncrasies of training data, degrading generalization.' },
    { id: 'ml_3', question: 'Which evaluation metric represents the proportion of actual positives that were correctly identified in binary classification?', options: ['Precision', 'Recall (Sensitivity)', 'F1-Score', 'Specificity'], correctAnswer: 1, explanation: 'Recall = True Positives / (True Positives + False Negatives).' },
    { id: 'ml_4', question: 'What is the purpose of regularization techniques like L1 (Lasso) and L2 (Ridge) in regression models?', options: ['To speed up database lookups', 'To penalize large weights and prevent overfitting', 'To increase model complexity', 'To normalize target labels'], correctAnswer: 1, explanation: 'Regularization adds a penalty term on weight magnitudes to prevent overfitting.' },
    { id: 'ml_5', question: 'Which machine learning algorithm uses an ensemble of multiple decision trees trained with bootstrap aggregating (bagging)?', options: ['K-Means Clustering', 'Random Forest', 'Support Vector Machine', 'Linear Regression'], correctAnswer: 1, explanation: 'Random Forest builds multiple decision trees on bootstrapped samples and aggregates their predictions.' },
    { id: 'ml_6', question: 'What is the purpose of cross-validation (e.g. k-fold cross-validation)?', options: ['To assess how model results will generalize to an independent dataset', 'To encrypt training features', 'To compress model weights', 'To generate synthetic data'], correctAnswer: 0, explanation: 'Cross-validation partitions data into k folds to evaluate model generalization.' },
    { id: 'ml_7', question: 'What is the F1-Score in classification models?', options: ['Arithmetic mean of precision and recall', 'Harmonic mean of precision and recall', 'Product of accuracy and loss', 'Geometric mean of true positives and false positives'], correctAnswer: 1, explanation: 'The F1-Score is the harmonic mean of precision and recall: `2 * (Precision * Recall) / (Precision + Recall)`.' },
    { id: 'ml_8', question: 'Which algorithm is commonly used for dimensionality reduction by projecting data onto orthogonal axes of maximum variance?', options: ['Principal Component Analysis (PCA)', 'K-Nearest Neighbors (KNN)', 'Decision Tree', 'Naive Bayes'], correctAnswer: 0, explanation: 'PCA finds principal components that maximize data variance in reduced dimensions.' },
    { id: 'ml_9', question: 'What is the Bias-Variance Tradeoff in machine learning?', options: ['Balancing underfitting (high bias) and overfitting (high variance) to minimize total error', 'Trading training time for memory usage', 'Balancing batch size and learning rate', 'Trading precision for model size'], correctAnswer: 0, explanation: 'High bias leads to underfitting; high variance leads to overfitting. Finding the right balance minimizes overall error.' },
    { id: 'ml_10', question: 'What is Gradient Descent in machine learning optimization?', options: ['An algorithm that iteratively adjusts model parameters in the direction of steepest descent of the loss function', 'A clustering algorithm', 'A data cleaning technique', 'A tree pruning algorithm'], correctAnswer: 0, explanation: 'Gradient descent minimizes the loss function by taking steps proportional to the negative gradient.' },
    { id: 'ml_11', question: 'What is the activation function commonly used in the output layer for multi-class classification?', options: ['Sigmoid', 'Softmax', 'ReLU', 'Linear'], correctAnswer: 1, explanation: 'Softmax turns unnormalized output logits into normalized probability distributions across multiple classes.' },
    { id: 'ml_12', question: 'Which clustering algorithm partitions n observations into k clusters where each observation belongs to the cluster with the nearest mean?', options: ['K-Means', 'DBSCAN', 'Hierarchical Clustering', 'PCA'], correctAnswer: 0, explanation: 'K-Means partitions data into k clusters centered around computed cluster centroids.' },
    { id: 'ml_13', question: 'What is the purpose of One-Hot Encoding in feature preprocessing?', options: ['To convert categorical variables into binary vectors', 'To normalize continuous numbers between 0 and 1', 'To handle missing values', 'To compress text features'], correctAnswer: 0, explanation: 'One-hot encoding represents categorical variables as binary vectors where only one element is 1.' },
    { id: 'ml_14', question: 'What is the vanishing gradient problem in deep neural networks?', options: ['Gradients become extremely small during backpropagation, causing earlier layers to learn very slowly', 'Gradients explode to infinity', 'Loss becomes zero immediately', 'Network runs out of memory'], correctAnswer: 0, explanation: 'In deep networks, multiplying small gradients through many layers causes them to shrink to zero.' },
    { id: 'ml_15', question: 'Which loss function is standard for training binary classification models?', options: ['Mean Squared Error (MSE)', 'Binary Cross-Entropy (Log Loss)', 'Categorical Hinge Loss', 'Mean Absolute Error (MAE)'], correctAnswer: 1, explanation: 'Binary Cross-Entropy measures the performance of a classification model whose output is a probability between 0 and 1.' },
    { id: 'ml_16', question: 'What does the ROC-AUC curve evaluate?', options: ['Model trade-off between True Positive Rate and False Positive Rate across all classification thresholds', 'Execution time vs memory consumption', 'Training loss vs validation loss', 'Clustering density vs silhouette score'], correctAnswer: 0, explanation: 'ROC curves plot TPR vs FPR at different classification thresholds, and AUC measures area under curve.' },
    { id: 'ml_17', question: 'What is the purpose of Data Normalization / Standard Scaling before training models like SVM or KNN?', options: ['To bring all features to a similar scale so distance calculations are not dominated by large numbers', 'To remove duplicate rows', 'To convert text to numbers', 'To eliminate outliers'], correctAnswer: 0, explanation: 'Distance-based algorithms require scaled features so features with large scales do not disproportionately bias distance metrics.' },
    { id: 'ml_18', question: 'What is Transfer Learning in machine learning and deep learning?', options: ['Reusing a pre-trained model on a new, related task to save training time and improve accuracy', 'Transferring weights to a database', 'Moving models from CPU to GPU', 'Converting models to JavaScript'], correctAnswer: 0, explanation: 'Transfer learning leverages representations learned on large datasets for a new specific task.' },
    { id: 'ml_19', question: 'What is the purpose of Dropout in deep neural network training?', options: ['Randomly deactivating neurons during training to prevent co-adaptation and overfitting', 'Dropping corrupted data rows', 'Stopping training early', 'Reducing input image resolution'], correctAnswer: 0, explanation: 'Dropout randomly sets a fraction of input units to 0 at each update in training time, acting as strong regularization.' },
    { id: 'ml_20', question: 'What does the term "Hyperparameter" refer to in machine learning?', options: ['Parameters set before the learning process begins (e.g., learning rate, number of trees)', 'Internal weights learned during training', 'Data labels in test set', 'Hardware specs of training cluster'], correctAnswer: 0, explanation: 'Hyperparameters are configuration variables set by the practitioner before training.' }
  ],

  docker: [
    { id: 'doc_1', question: 'What is the main difference between a Docker container and a Virtual Machine?', options: ['Containers share the host OS kernel; VMs run a full guest OS on top of a hypervisor', 'Containers require more memory than VMs', 'VMs do not use hypervisors', 'Containers cannot run on Linux'], correctAnswer: 0, explanation: 'Containers virtualize at the OS level sharing the host kernel, making them lightweight.' },
    { id: 'doc_2', question: 'Which command is used to build a Docker image from a Dockerfile in the current directory?', options: ['docker create .', 'docker build -t my-app .', 'docker make', 'docker run -b .'], correctAnswer: 1, explanation: '`docker build -t <tag> .` builds an image from the Dockerfile in the specified path.' },
    { id: 'doc_3', question: 'What is the purpose of the `EXPOSE` instruction in a Dockerfile?', options: ['It informs Docker that the container listens on the specified network ports at runtime', 'It maps host ports automatically', 'It makes the container public on the internet', 'It encrypts container traffic'], correctAnswer: 0, explanation: '`EXPOSE` serves as documentation between the author of the image and the person running the container.' },
    { id: 'doc_4', question: 'What is Docker Compose used for?', options: ['Defining and running multi-container Docker applications via YAML configuration', 'Compiling Docker source code', 'Creating Linux kernel patches', 'Installing Docker Desktop'], correctAnswer: 0, explanation: 'Docker Compose allows configuring and launching multi-container architectures with single commands.' },
    { id: 'doc_5', question: 'How do you persist data generated by and used by Docker containers?', options: ['Using Docker Volumes or Bind Mounts', 'Containers automatically save data to host disk forever', 'Using RAM disks only', 'By committing images on every write'], correctAnswer: 0, explanation: 'Docker Volumes and Bind Mounts provide persistence separate from container lifecycles.' },
    { id: 'doc_6', question: 'What does the `CMD` instruction specify in a Dockerfile?', options: ['The default command to execute when running the container', 'The build-time compilation command', 'The root password', 'The container network IP'], correctAnswer: 0, explanation: '`CMD` provides defaults for an executing container.' },
    { id: 'doc_7', question: 'What is the difference between `COPY` and `ADD` in a Dockerfile?', options: ['`COPY` is basic file copying; `ADD` can also unpack tar archives and fetch URLs', '`COPY` only works for directories; `ADD` only works for files', 'There is no difference', '`ADD` is deprecated and unsupported'], correctAnswer: 0, explanation: '`COPY` copies local files; `ADD` supports local tar auto-extraction and remote URLs.' },
    { id: 'doc_8', question: 'Which command lists all currently running Docker containers?', options: ['docker ps', 'docker list', 'docker images', 'docker containers --all'], correctAnswer: 0, explanation: '`docker ps` lists running containers (use `-a` to include stopped containers).' },
    { id: 'doc_9', question: 'What is a Multi-Stage Docker build used for?', options: ['To create smaller, production-ready images by leaving build dependencies behind in intermediate stages', 'To run containers across multiple clouds', 'To install multiple OS kernels', 'To run multiple services in one container'], correctAnswer: 0, explanation: 'Multi-stage builds allow separating build environments from final lean runtime images.' },
    { id: 'doc_10', question: 'What does the `.dockerignore` file do?', options: ['Excludes files and directories from the build context sent to the Docker daemon', 'Prevents Docker from installing packages', 'Ignores network errors', 'Blocks incoming HTTP requests'], correctAnswer: 0, explanation: '`.dockerignore` excludes unnecessary files from being transferred to the build context.' },
    { id: 'doc_11', question: 'Which command stops a running container with ID `abc123` gracefully?', options: ['docker stop abc123', 'docker kill abc123', 'docker delete abc123', 'docker exit abc123'], correctAnswer: 0, explanation: '`docker stop` sends SIGTERM to allow graceful shutdown, then SIGKILL if needed.' },
    { id: 'doc_12', question: 'What is Docker Hub?', options: ['A cloud-based registry service allowing users to share and download Docker images', 'A hardware router for Docker', 'A container compiler', 'A Kubernetes controller'], correctAnswer: 0, explanation: 'Docker Hub is the official public container registry.' },
    { id: 'doc_13', question: 'What does the `-d` flag in `docker run -d my-image` signify?', options: ['Detached mode (runs container in the background and prints container ID)', 'Debug mode', 'Delete mode on container exit', 'Development mode'], correctAnswer: 0, explanation: '`-d` runs the container detached in the background.' },
    { id: 'doc_14', question: 'How do you map port 80 of host to port 8080 of container when running a container?', options: ['-p 80:8080', '-p 8080:80', '--port 80->8080', '-map 80-8080'], correctAnswer: 0, explanation: 'The syntax is `-p <host_port>:<container_port>`.' },
    { id: 'doc_15', question: 'What is a Docker image layer?', options: ['An immutable, read-only filesystem change created by instructions in a Dockerfile', 'A physical partition on disk', 'A network security firewall layer', 'A RAM caching tier'], correctAnswer: 0, explanation: 'Each instruction in a Dockerfile creates a read-only layer in the image union filesystem.' },
    { id: 'doc_16', question: 'Which command removes all stopped containers, unused networks, and dangling images?', options: ['docker system prune', 'docker clean all', 'docker delete unused', 'docker reset'], correctAnswer: 0, explanation: '`docker system prune` cleans up unused containers, networks, and images.' },
    { id: 'doc_17', question: 'What is the purpose of the `ENV` instruction in a Dockerfile?', options: ['Sets environment variables available during build and container runtime', 'Installs packages', 'Configures DNS', 'Enables encrypted memory'], correctAnswer: 0, explanation: '`ENV` sets persistent environment variables.' },
    { id: 'doc_18', question: 'What does `docker exec -it <container_id> sh` allow you to do?', options: ['Open an interactive shell inside a currently running container', 'Restart the container', 'View container logs', 'Delete the container'], correctAnswer: 0, explanation: '`docker exec -it` attaches an interactive terminal session inside a running container.' },
    { id: 'doc_19', question: 'What is an Entrypoint in a Dockerfile?', options: ['Specifies the executable that will always run when the container starts', 'The entry gate in networking', 'The root directory of the host', 'A security certificate'], correctAnswer: 0, explanation: '`ENTRYPOINT` defines the executable command that runs when a container launches.' },
    { id: 'doc_20', question: 'What is the purpose of Docker Swarm or Kubernetes in containerized environments?', options: ['Orchestrating, scaling, and managing container clusters across multiple host machines', 'Compiling Dockerfiles', 'Creating single-host Docker images', 'Editing Docker configuration files'], correctAnswer: 0, explanation: 'Container orchestrators automate deployment, scaling, networking, and availability across clusters.' }
  ],

  java: [
    { id: 'java_1', question: 'What is the primary difference between JDK, JRE, and JVM in Java?', options: ['JDK contains JRE and development tools; JRE contains JVM and libraries; JVM executes bytecode', 'JVM is the IDE; JDK is the compiler only; JRE is the web server', 'JDK is purely for mobile; JRE is for desktop', 'There is no difference'], correctAnswer: 0, explanation: 'JDK is the full development kit containing JRE and javac; JRE provides runtime libraries and the JVM.' },
    { id: 'java_2', question: 'What does the `final` keyword indicate when applied to a class in Java?', options: ['The class cannot be instantiated', 'The class cannot be subclassed / extended', 'All methods are automatically static', 'The class is garbage collected immediately'], correctAnswer: 1, explanation: 'A final class cannot be extended by any other subclass.' },
    { id: 'java_3', question: 'What is the difference between `==` and `.equals()` when comparing Java objects?', options: ['`==` compares memory references; `.equals()` compares logical content equality', '`==` compares strings; `.equals()` is for numbers only', 'There is no difference in Java', '`.equals()` is faster than `==`'], correctAnswer: 0, explanation: '`==` tests object identity (reference comparison); `.equals()` tests value equality.' },
    { id: 'java_4', question: 'Which collection class in Java is synchronized and thread-safe by default?', options: ['ArrayList', 'Vector', 'LinkedList', 'HashSet'], correctAnswer: 1, explanation: '`Vector` methods are synchronized, making it thread-safe compared to `ArrayList`.' },
    { id: 'java_5', question: 'What is the purpose of Spring Boot Auto-Configuration?', options: ['Automatically configures beans and dependencies based on classpath JARs', 'Compiles Java to native C code', 'Replaces the JVM', 'Generates frontend HTML templates'], correctAnswer: 0, explanation: 'Spring Boot `@EnableAutoConfiguration` attempts to automatically configure Spring application beans based on classpath dependencies.' },
    { id: 'java_6', question: 'What is the role of the `@Autowired` annotation in Spring / Spring Boot?', options: ['Enables automatic dependency injection of Spring beans', 'Configures database passwords', 'Generates unit tests', 'Validates HTTP inputs'], correctAnswer: 0, explanation: '`@Autowired` marks a constructor, field, or setter method to be autowired by Spring dependency injection facilities.' },
    { id: 'java_7', question: 'Which interface must be implemented to allow an object to be sorted using `Collections.sort()` without a comparator?', options: ['Comparable<T>', 'Cloneable', 'Serializable', 'Iterable'], correctAnswer: 0, explanation: 'Implementing `Comparable<T>` with `compareTo()` defines natural ordering for instances.' },
    { id: 'java_8', question: 'What is a Checked Exception in Java?', options: ['An exception checked at compile-time that must be either caught or declared with throws', 'An exception that crashes the JVM instantly', 'An exception occurring only in unchecked arrays', 'A hardware memory fault'], correctAnswer: 0, explanation: 'Checked exceptions inherit from `Exception` (excluding `RuntimeException`) and must be handled at compile-time.' },
    { id: 'java_9', question: 'What does the `transient` keyword signify for a class member variable in Java?', options: ['The variable will not be serialized when the object is serialized', 'The variable is immutable', 'The variable is stored in flash memory', 'The variable is thread-local'], correctAnswer: 0, explanation: '`transient` fields are excluded from the Java object serialization process.' },
    { id: 'java_10', question: 'What is the time complexity of `HashMap.get(key)` in Java on average?', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], correctAnswer: 0, explanation: 'Java HashMap provides O(1) average time complexity for get and put operations via hashing.' },
    { id: 'java_11', question: 'What is the purpose of the Java Garbage Collector (GC)?', options: ['Automatically reclaiming dynamically allocated heap memory by freeing unreferenced objects', 'Deleting unused source files', 'Cleaning compiler warnings', 'Optimizing database queries'], correctAnswer: 0, explanation: 'Java Garbage Collection tracks object references and deallocates unreachable heap memory automatically.' },
    { id: 'java_12', question: 'What is the difference between `String`, `StringBuilder`, and `StringBuffer`?', options: ['`String` is immutable; `StringBuilder` is mutable and unsynchronized; `StringBuffer` is mutable and thread-safe', 'All three are identical', '`String` is thread-safe; `StringBuffer` is immutable', '`StringBuilder` is only for numbers'], correctAnswer: 0, explanation: '`String` instances are immutable; `StringBuilder` is fast and mutable; `StringBuffer` methods are synchronized.' },
    { id: 'java_13', question: 'What does the `@RestController` annotation do in Spring Boot?', options: ['Combines `@Controller` and `@ResponseBody`, returning domain objects directly as JSON/XML responses', 'Renders JSP views only', 'Secures database credentials', 'Creates Docker containers'], correctAnswer: 0, explanation: '`@RestController` is a convenience annotation combining `@Controller` and `@ResponseBody`.' },
    { id: 'java_14', question: 'Which HTTP status code is returned by a REST API when a requested resource is created successfully?', options: ['200 OK', '201 Created', '204 No Content', '302 Found'], correctAnswer: 1, explanation: 'HTTP 201 Created indicates the request succeeded and led to resource creation.' },
    { id: 'java_15', question: 'What is the purpose of Java Streams introduced in Java 8?', options: ['To process sequences of elements with functional-style operations (map, filter, reduce)', 'To read binary files from disk only', 'To replace SQL queries', 'To handle multithreaded socket I/O only'], correctAnswer: 0, explanation: 'Java Streams provide a declarative pipeline for transforming and aggregating collections.' },
    { id: 'java_16', question: 'What does `@Transactional` do in Spring applications?', options: ['Wraps method execution within a database transaction, committing on success and rolling back on runtime exceptions', 'Executes methods asynchronously', 'Encrypts method parameters', 'Logs execution time'], correctAnswer: 0, explanation: '`@Transactional` manages transactional boundaries with automatic commit and rollback.' },
    { id: 'java_17', question: 'What is the difference between an Abstract Class and an Interface in modern Java (Java 8+)?', options: ['Abstract classes can maintain state (instance fields) and constructors; Interfaces define contracts and can have default methods', 'Interfaces can have constructors', 'Abstract classes cannot have method implementations', 'There is no difference'], correctAnswer: 0, explanation: 'Abstract classes have state and constructors; interfaces define behavior contracts with static and default methods.' },
    { id: 'java_18', question: 'What is Maven / Gradle primarily used for in Java projects?', options: ['Dependency management and build lifecycle automation', 'Code compilation only', 'Database administration', 'UI wireframing'], correctAnswer: 0, explanation: 'Maven and Gradle automate dependency resolution, packaging (JAR/WAR), testing, and deployment.' },
    { id: 'java_19', question: 'What is the Diamond Problem and how does Java prevent it?', options: ['Multiple inheritance of state causing ambiguity; prevented by disallowing multiple class inheritance', 'A memory leak in pointers', 'A dead-lock between threads', 'A syntax bug in generics'], correctAnswer: 0, explanation: 'Java avoids the diamond problem of multiple inheritance by allowing a class to extend only one parent class.' },
    { id: 'java_20', question: 'What does the `Optional<T>` class in Java aim to address?', options: ['To provide a type-level solution for representing optional values and preventing `NullPointerException`', 'To make methods run faster', 'To format output strings', 'To compress objects in memory'], correctAnswer: 0, explanation: '`Optional<T>` explicitly represents the presence or absence of a value without returning null.' }
  ],

  cpp: [
    { id: 'cpp_1', question: 'What is the purpose of a Virtual Destructor in C++ base classes?', options: ['To ensure derived class destructors are properly called when deleting via a base class pointer', 'To allocate dynamic memory', 'To prevent memory copying', 'To speed up class instantiation'], correctAnswer: 0, explanation: 'A virtual destructor ensures polymorphic deletion invokes the derived class destructor first.' },
    { id: 'cpp_2', question: 'What is RAII (Resource Acquisition Is Initialization) in C++?', options: ['A design pattern where resource lifetime is tied to object lifetime and automatically cleaned up on scope exit', 'A compiler optimization flag', 'A manual garbage collector', 'A network socket protocol'], correctAnswer: 0, explanation: 'RAII binds resource holding to object lifetime, ensuring cleanup in destructors.' },
    { id: 'cpp_3', question: 'What is the difference between `std::unique_ptr` and `std::shared_ptr` in modern C++?', options: ['`unique_ptr` enforces exclusive ownership; `shared_ptr` provides reference-counted shared ownership', '`shared_ptr` is faster than `unique_ptr`', '`unique_ptr` cannot be moved', 'There is no difference'], correctAnswer: 0, explanation: '`unique_ptr` has single exclusive ownership with zero overhead; `shared_ptr` uses reference counting.' },
    { id: 'cpp_4', question: 'What does the `std::move` function do in C++11 and later?', options: ['Casts an lvalue to an rvalue reference to enable move semantics without copying', 'Physically moves memory on the motherboard', 'Copies arrays between pointers', 'Deletes objects from memory'], correctAnswer: 0, explanation: '`std::move` unconditionally casts its argument to an rvalue reference.' },
    { id: 'cpp_5', question: 'What is the average time complexity of inserting and finding elements in `std::map` vs `std::unordered_map`?', options: ['`std::map` is O(log n) via Red-Black Trees; `std::unordered_map` is O(1) average via Hash Tables', 'Both are O(n)', '`std::map` is O(1); `std::unordered_map` is O(log n)', 'Both are O(1)'], correctAnswer: 0, explanation: '`std::map` is a self-balancing binary search tree (O(log n)); `std::unordered_map` is a hash map (O(1) average).' },
    { id: 'cpp_6', question: 'What is a segmentation fault (SIGSEGV) in C / C++?', options: ['An error caused by attempting to access memory that the CPU/OS has not allocated to the program', 'A compiler syntax error', 'A network timeout', 'A stack overflow only'], correctAnswer: 0, explanation: 'Segmentation faults occur when a process accesses invalid or unassigned virtual memory addresses.' },
    { id: 'cpp_7', question: 'What does the `const` keyword at the end of a C++ member function declaration mean e.g. `void print() const;`?', options: ['The member function promises not to modify any member variables of the calling object', 'The return value is immutable', 'The function cannot take arguments', 'The function is static'], correctAnswer: 0, explanation: 'A const member function cannot modify object state (except mutable members).' },
    { id: 'cpp_8', question: 'What is the difference between Stack and Heap memory allocation in C++?', options: ['Stack allocation is fast, automatic, and scoped; Heap allocation is manual/dynamic and persists until deallocated', 'Heap is faster than stack', 'Stack has unlimited capacity', 'Heap is managed automatically without pointers'], correctAnswer: 0, explanation: 'Stack memory is managed automatically per stack frame; heap memory is allocated dynamically via `new`/`malloc`.' },
    { id: 'cpp_9', question: 'What is a dangling pointer in C and C++?', options: ['A pointer that points to a memory location that has already been deallocated / freed', 'A pointer initialized to NULL', 'A pointer to a constant integer', 'A pointer inside a template'], correctAnswer: 0, explanation: 'Dangling pointers arise when object memory is freed without modifying the pointer.' },
    { id: 'cpp_10', question: 'What does the `template <typename T>` construct provide in C++?', options: ['Generic programming enabling functions and classes to operate with generic types without code duplication', 'Dynamic runtime type reflection', 'Automated unit test generation', 'Memory encryption'], correctAnswer: 0, explanation: 'Templates allow writing generic code parameterized over arbitrary types evaluated at compile-time.' },
    { id: 'cpp_11', question: 'What is the Rule of Five in modern C++?', options: ['If you declare any of destructor, copy constructor, copy assignment, move constructor, or move assignment, you should likely declare all five', 'Five design patterns for GUI applications', 'Maximum five threads per process', 'Five levels of pointer indirection'], correctAnswer: 0, explanation: 'The Rule of Five states that custom resource management typically requires implementing all 5 special member functions.' },
    { id: 'cpp_12', question: 'What is the time complexity of searching in a balanced Binary Search Tree (e.g. AVL, Red-Black)?', options: ['O(log n)', 'O(1)', 'O(n)', 'O(n log n)'], correctAnswer: 0, explanation: 'Balanced binary search trees maintain logarithmic height, guaranteeing O(log n) search, insert, and delete.' },
    { id: 'cpp_13', question: 'What is the difference between QuickSort and MergeSort?', options: ['QuickSort is an in-place partitioning sort with O(n log n) average and O(n^2) worst case; MergeSort is stable O(n log n) requiring O(n) auxiliary space', 'MergeSort is in-place and unstable', 'QuickSort requires O(n^2) auxiliary memory', 'There is no difference in asymptotic bounds'], correctAnswer: 0, explanation: 'QuickSort partitions in-place; MergeSort divides and merges with guaranteed O(n log n) time and O(n) auxiliary space.' },
    { id: 'cpp_14', question: 'What is the difference between BFS (Breadth-First Search) and DFS (Depth-First Search)?', options: ['BFS uses a Queue exploring level-by-level; DFS uses a Stack/Recursion exploring deep branches first', 'BFS uses recursion only', 'DFS is for shortest path in unweighted graphs', 'BFS uses a Max Heap'], correctAnswer: 0, explanation: 'BFS uses a queue FIFO order to find shortest paths in unweighted graphs; DFS explores each branch deeply using LIFO stack.' },
    { id: 'cpp_15', question: 'What is the purpose of `reinterpret_cast` in C++?', options: ['To convert one pointer type directly to another bitwise without type safety checks', 'To cast polymorphic classes safely down the hierarchy', 'To remove const qualifiers', 'To convert float to int with rounding'], correctAnswer: 0, explanation: '`reinterpret_cast` reinterprets underlying bit patterns between unrelated pointer/integer types.' },
    { id: 'cpp_16', question: 'What does `dynamic_cast` do in C++?', options: ['Safely converts pointers and references to classes up, down, and sideways along an inheritance hierarchy using RTTI', 'Performs compile-time constant casts', 'Allocates dynamic memory', 'Creates thread locks'], correctAnswer: 0, explanation: '`dynamic_cast` checks runtime type information (RTTI) and returns nullptr or throws on invalid downcasts.' },
    { id: 'cpp_17', question: 'What is a Hash Collision and how is it commonly resolved?', options: ['When two distinct keys hash to the same bucket index; resolved via Chaining or Open Addressing', 'When a database crashes on disk write', 'When two threads access the same memory', 'When stack memory collides with heap'], correctAnswer: 0, explanation: 'Hash collisions occur when different keys yield identical hash slots, handled by chaining or open addressing (linear/quadratic probing).' },
    { id: 'cpp_18', question: 'What is the space complexity of a recursive Fibonacci algorithm without memoization?', options: ['O(n) due to maximum call stack depth', 'O(1)', 'O(2^n)', 'O(n^2)'], correctAnswer: 0, explanation: 'The call stack grows linearly to depth n before returning, making auxiliary space complexity O(n).' },
    { id: 'cpp_19', question: 'What is the purpose of the `constexpr` keyword in C++11 and later?', options: ['Enables expressions and functions to be evaluated at compile time', 'Makes variables read-only at runtime only', 'Prevents compiler optimization', 'Declares global thread variables'], correctAnswer: 0, explanation: '`constexpr` specifies that the value of an object or function can be evaluated at compile time.' },
    { id: 'cpp_20', question: 'What does Dijkstra\'s Algorithm find in a weighted graph?', options: ['The shortest path from a single source node to all other nodes in a graph with non-negative edge weights', 'The minimum spanning tree', 'All topological sorts', 'Strongly connected components'], correctAnswer: 0, explanation: 'Dijkstra\'s algorithm computes single-source shortest paths for graphs with non-negative edge weights.' }
  ],

  cloud_aws: [
    { id: 'aws_1', question: 'What is the primary difference between Amazon EC2 and AWS Lambda?', options: ['EC2 provides provisioned virtual servers; Lambda is serverless compute running code on demand without managing servers', 'EC2 is free; Lambda is only for enterprise', 'Lambda cannot run Python code', 'EC2 does not support Linux'], correctAnswer: 0, explanation: 'EC2 is Infrastructure-as-a-Service (virtual machines); Lambda is Function-as-a-Service (serverless).' },
    { id: 'aws_2', question: 'What is Amazon S3 primarily used for?', options: ['Highly scalable, durable object storage for files, media, and backups', 'Relational SQL database', 'Virtual CPU computing', 'DNS domain routing'], correctAnswer: 0, explanation: 'Amazon Simple Storage Service (S3) is an industry-standard object storage service.' },
    { id: 'aws_3', question: 'What is Amazon RDS?', options: ['A managed relational database service supporting MySQL, PostgreSQL, Oracle, and SQL Server', 'A Redis in-memory cache', 'A serverless container orchestrator', 'A firewall load balancer'], correctAnswer: 0, explanation: 'Amazon Relational Database Service (RDS) automates database setup, patching, backups, and scaling.' },
    { id: 'aws_4', question: 'What is AWS IAM (Identity and Access Management) used for?', options: ['Securely controlling authentication and fine-grained authorization access to AWS services and resources', 'Managing internet domain names', 'Deploying Docker containers', 'Monitoring CPU temperatures'], correctAnswer: 0, explanation: 'IAM manages users, groups, roles, and policies to control access permissions across AWS.' },
    { id: 'aws_5', question: 'What does Auto Scaling in AWS provide?', options: ['Automatically adjusts the number of compute instances in response to changing traffic demands and health checks', 'Automatically increases database storage without billing', 'Compresses images automatically', 'Reroutes DNS traffic'], correctAnswer: 0, explanation: 'Auto Scaling monitors applications and automatically adjusts capacity to maintain steady performance at lowest cost.' },
    { id: 'aws_6', question: 'What is an AWS CloudFront distribution?', options: ['A fast Content Delivery Network (CDN) service delivering data, videos, and APIs securely with low latency globally', 'A database migration service', 'A virtual private cloud gateway', 'A code compilation pipeline'], correctAnswer: 0, explanation: 'CloudFront is AWS global CDN that caches content at edge locations worldwide.' },
    { id: 'aws_7', question: 'What is Infrastructure as Code (IaC) with tools like AWS CloudFormation or Terraform?', options: ['Defining, provisioning, and managing cloud infrastructure using declarative configuration files', 'Writing backend code in HTML', 'Compiling cloud binaries', 'Running unit tests in browser'], correctAnswer: 0, explanation: 'IaC manages cloud architectures declaratively in version-controlled configuration files.' },
    { id: 'aws_8', question: 'What is a Virtual Private Cloud (VPC) in AWS?', options: ['A logically isolated virtual network dedicated to your AWS account with customizable IP ranges and subnets', 'A public web server', 'A shared database cluster', 'An email delivery service'], correctAnswer: 0, explanation: 'Amazon VPC lets you provision an isolated virtual network where you launch AWS resources.' },
    { id: 'aws_9', question: 'What is Amazon DynamoDB?', options: ['A fully managed, serverless, key-value and document NoSQL database designed for single-digit millisecond performance', 'A relational MySQL server', 'An object storage bucket', 'A container registry'], correctAnswer: 0, explanation: 'DynamoDB is a fast, highly scalable serverless NoSQL database.' },
    { id: 'aws_10', question: 'What is CI/CD in modern software engineering and DevOps?', options: ['Continuous Integration and Continuous Delivery / Deployment for automated testing and releases', 'Cloud Instance / Computer Distribution', 'Container Isolation and Container Decoupling', 'Code Inspection and Code Documentation'], correctAnswer: 0, explanation: 'CI/CD automates the build, test, and release cycle from code commits to production.' },
    { id: 'aws_11', question: 'What is an Application Load Balancer (ALB) in AWS?', options: ['Distributes incoming application traffic across multiple targets (e.g. EC2, containers) at Layer 7 (HTTP/HTTPS)', 'A physical Ethernet router', 'A database read replica', 'A DNS record generator'], correctAnswer: 0, explanation: 'ALB operates at the application layer (Layer 7) providing advanced request routing based on path, host, and headers.' },
    { id: 'aws_12', question: 'What is Amazon CloudWatch used for?', options: ['Monitoring cloud resources, application metrics, logs, and setting automated alarm triggers', 'Domain name registration', 'Sending bulk emails', 'Compiling C++ code'], correctAnswer: 0, explanation: 'CloudWatch provides monitoring and observability for AWS resources and applications.' },
    { id: 'aws_13', question: 'What is the purpose of AWS Route 53?', options: ['A highly available and scalable cloud Domain Name System (DNS) web service', 'A message queuing service', 'A video streaming platform', 'A firewall load balancer'], correctAnswer: 0, explanation: 'Amazon Route 53 effectively connects user requests to infrastructure running in AWS and external endpoints.' },
    { id: 'aws_14', question: 'What is Amazon SQS (Simple Queue Service)?', options: ['A fully managed message queuing service that decouples and scales microservices and serverless apps', 'A SQL database engine', 'A static file hosting service', 'A code editor in browser'], correctAnswer: 0, explanation: 'SQS enables asynchronous communication between distributed software components via message queues.' },
    { id: 'aws_15', question: 'What is the difference between AWS SNS (Simple Notification Service) and SQS?', options: ['SNS is a publish/subscribe pub-sub push notification service; SQS is a message queue for pull-based consumers', 'SNS is for databases only; SQS is for networking', 'There is no difference', 'SQS is only for SMS messages'], correctAnswer: 0, explanation: 'SNS pushes messages to many subscribers (fan-out); SQS buffers messages for worker polling.' },
    { id: 'aws_16', question: 'What is Amazon Elastic Container Service (ECS) and EKS?', options: ['Managed container orchestration services for Docker containers and Kubernetes on AWS', 'Virtual machines without networks', 'Database backup services', 'CDN caching edges'], correctAnswer: 0, explanation: 'ECS and EKS are managed services for running, scaling, and managing containerized applications.' },
    { id: 'aws_17', question: 'What is the AWS Shared Responsibility Model in cloud security?', options: ['AWS manages security OF the cloud (infrastructure, hardware); customer manages security IN the cloud (data, OS, configurations)', 'AWS is responsible for 100% of customer application code', 'Customer is responsible for physical server hardware', 'Security is handled entirely by ISPs'], correctAnswer: 0, explanation: 'AWS secures host OS and physical data centers; customers configure IAM, encryption, network access, and application code.' },
    { id: 'aws_18', question: 'What is an AWS KMS (Key Management Service) key used for?', options: ['Creating and managing cryptographic keys to encrypt data across AWS services and applications', 'Managing SSH passwords for root user', 'Generating SSL domain names', 'Validating credit cards'], correctAnswer: 0, explanation: 'AWS KMS makes it easy to create and control keys used to encrypt data.' },
    { id: 'aws_19', question: 'What is the purpose of Azure App Service / Google Cloud Run in multi-cloud architectures?', options: ['Fully managed platforms for building, deploying, and scaling web apps and containerized services serverlessly', 'Physical data cabling', 'Compiling Linux kernels', 'Replacing DNS servers'], correctAnswer: 0, explanation: 'Cloud Run and App Service let developers deploy code and containers quickly without provisioning servers.' },
    { id: 'aws_20', question: 'What is Blue-Green Deployment in DevOps release pipelines?', options: ['A deployment strategy where two identical environments (Blue active, Green new) switch traffic seamlessly with zero downtime', 'Deploying only on weekends', 'Running tests on green-themed terminals', 'Deleting old databases before updating'], correctAnswer: 0, explanation: 'Blue-Green deployments minimize downtime and risk by running new code alongside existing production before switching routers.' }
  ],

  soft_skills: [
    { id: 'soft_1', question: 'In the Agile Scrum framework, what is the primary purpose of the Daily Standup meeting?', options: ['To synchronize activities, discuss progress since yesterday, planned work for today, and identify blockers', 'To give performance appraisals to team members', 'To demo the completed product to external clients', 'To assign new salary bands'], correctAnswer: 0, explanation: 'Daily standups are 15-minute syncs to align on sprint goals, progress, and remove impediments.' },
    { id: 'soft_2', question: 'What is the role of the Product Owner in Scrum methodology?', options: ['Maximizing the value of the product by managing and prioritizing the Product Backlog', 'Managing the developers daily schedules and time logs', 'Writing all automated unit tests', 'Serving as HR manager'], correctAnswer: 0, explanation: 'The Product Owner defines backlog items and prioritizes them according to business and user value.' },
    { id: 'soft_3', question: 'What does Sprint Retrospective focus on in Agile development?', options: ['Reflecting on the past sprint to identify what went well, what can be improved, and creating actionable improvements', 'Demoing software features to stakeholders', 'Writing technical documentation', 'Estimating user story points for next quarter'], correctAnswer: 0, explanation: 'Retrospectives are continuous improvement meetings held at the end of each sprint.' },
    { id: 'soft_4', question: 'When encountering a complex technical bug with unclear root causes, what is the best initial problem-solving step?', options: ['Reproduce the issue consistently, isolate variables, check logs, and inspect recent changes', 'Immediately rewrite the entire subsystem from scratch', 'Blame external libraries without testing', 'Ignore the issue until customers report it again'], correctAnswer: 0, explanation: 'Systematic debugging involves reproducing, isolating conditions, reviewing logs, and hypothesis testing.' },
    { id: 'soft_5', question: 'What is constructive Code Review best practice for software engineers?', options: ['Focusing on code quality, correctness, security, readability, and providing clear, respectful feedback with reasoning', 'Pointing out flaws aggressively to assert dominance', 'Approving pull requests instantly without reading code', 'Enforcing personal styling preferences over team standards'], correctAnswer: 0, explanation: 'Constructive code reviews foster team growth, maintain code standards, and catch bugs collaboratively.' },
    { id: 'soft_6', question: 'How should an engineer communicate a potential project deadline slip to stakeholders?', options: ['Proactively inform stakeholders early with the context, trade-off options, and a revised realistic delivery plan', 'Wait until the deadline date arrives before mentioning delays', 'Work 24-hour shifts silently without telling anyone', 'Reduce software quality without documentation'], correctAnswer: 0, explanation: 'Early, transparent communication allows stakeholders to adjust expectations and scope collaboratively.' },
    { id: 'soft_7', question: 'What does the term "Technical Debt" describe in software engineering projects?', options: ['The implied cost of future rework caused by choosing an easy/limited solution now instead of a better long-term approach', 'Monetary loans taken from venture capital', 'Overdue cloud server bills', 'Hardware depreciation in data centers'], correctAnswer: 0, explanation: 'Technical debt reflects the extra development effort required in the future due to expedient initial design shortcuts.' },
    { id: 'soft_8', question: 'In collaborative engineering teams, what is effective active listening?', options: ['Paying full attention, understanding the speaker\'s perspective, asking clarifying questions, and summarizing key takeaways', 'Planning your rebuttal while the other person is still speaking', 'Interrupting frequently to offer solutions immediately', 'Multitasking on code during 1-on-1 discussions'], correctAnswer: 0, explanation: 'Active listening involves attentive presence, asking clarifying questions, and confirming mutual understanding.' },
    { id: 'soft_9', question: 'What is the concept of a MVP (Minimum Viable Product)?', options: ['A version of a new product with just enough features to be usable by early customers and validate core hypotheses', 'A product with zero bugs and 10-year feature roadmap', 'A disposable prototype deleted after one demo', 'A product built without unit testing'], correctAnswer: 0, explanation: 'An MVP allows teams to collect maximum validated learning about customers with the least engineering effort.' },
    { id: 'soft_10', question: 'What is the purpose of User Story Point Estimation (e.g. Planning Poker) in Agile teams?', options: ['To estimate the relative effort, complexity, and uncertainty of tasks collaboratively rather than exact hours', 'To grade individual engineer productivity for bonuses', 'To calculate exact line-of-code counts', 'To time how fast developers type'], correctAnswer: 0, explanation: 'Story points measure relative complexity and risk, helping the team forecast sprint velocity.' },
    { id: 'soft_11', question: 'How do effective engineering leaders handle disagreements regarding technical architecture decisions?', options: ['Encourage open debate with data and prototypes, align on criteria, decide decisively, and commit as a unified team (Disagree and Commit)', 'Force top-down decisions without hearing arguments', 'Allow endless debates without ever making a decision', 'Assign the architecture to the loud speaker'], correctAnswer: 0, explanation: 'Healthy teams debate openly using evidence and trade-offs, then align behind the chosen direction.' },
    { id: 'soft_12', question: 'What is the purpose of a Post-Mortem / Incident Review following a production outage?', options: ['A blameless review to understand root causes, timeline, and implement systemic safeguards preventing recurrence', 'A meeting to assign blame and penalize the developer who deployed', 'A marketing press release', 'A server deletion ceremony'], correctAnswer: 0, explanation: 'Blameless post-mortems analyze processes and systems to improve overall organizational resilience.' },
    { id: 'soft_13', question: 'What is the difference between Kanban and Scrum?', options: ['Kanban is a continuous flow system focused on limiting Work In Progress (WIP); Scrum organizes work in time-boxed Sprints', 'Kanban has strict 2-week iterations; Scrum has no sprints', 'Scrum does not allow backlogs', 'Kanban requires daily sprint demos'], correctAnswer: 0, explanation: 'Kanban optimizes continuous flow with WIP limits, whereas Scrum operates on fixed-cadence sprints.' },
    { id: 'soft_14', question: 'What is Cross-Functional Collaboration in modern product development?', options: ['Engineers, designers, product managers, and QA working together towards shared user and business outcomes', 'Developers working exclusively with developers in isolation', 'Outsourcing all coding to external vendors', 'Rotating engineers through non-technical sales calls daily'], correctAnswer: 0, explanation: 'Cross-functional teams unite diverse skill sets to build and iterate on products effectively.' },
    { id: 'soft_15', question: 'What does DRY (Don\'t Repeat Yourself) principle advocate in software engineering?', options: ['Reducing repetition of software patterns and domain logic by replacing it with abstractions or reusable functions', 'Never running tests more than once', 'Writing code without documentation', 'Using single-letter variable names'], correctAnswer: 0, explanation: 'DRY emphasizes that every piece of knowledge must have a single, unambiguous representation in a system.' },
    { id: 'soft_16', question: 'What does the KISS principle stand for in engineering design?', options: ['Keep It Simple, Stupid — prioritizing simplicity and avoiding unnecessary complexity in system architecture', 'Keep Input Synchronized Server-side', 'Kernel Initialization Security Standard', 'Key Infrastructure Storage System'], correctAnswer: 0, explanation: 'KISS states that systems work best if kept simple rather than made complicated.' },
    { id: 'soft_17', question: 'What is psychological safety in high-performing engineering teams?', options: ['A team climate where members feel safe to take interpersonal risks, ask questions, admit mistakes, and propose bold ideas', 'Restricting internet access on work computers', 'Eliminating code reviews to prevent hurt feelings', 'Working completely in isolation'], correctAnswer: 0, explanation: 'Psychological safety is the bedrock of innovative teams, allowing candid feedback and rapid learning.' },
    { id: 'soft_18', question: 'When mentoring junior developers, what is the most effective approach?', options: ['Guiding them through problem-solving with questions and pair programming, encouraging curiosity and independent thinking', 'Giving them answers immediately without explaining context', 'Assigning only manual data-entry tasks', 'Forbidding them from asking questions'], correctAnswer: 0, explanation: 'Empowering mentorship guides thinking frameworks and fosters long-term technical autonomy.' },
    { id: 'soft_19', question: 'What is the definition of "Definition of Done" (DoD) in Agile projects?', options: ['An agreed-upon checklist of criteria (e.g. code written, tests passing, reviewed, docs updated) required before a story is considered complete', 'The date the company closes', 'When developer marks PR as draft', 'When client pays final invoice'], correctAnswer: 0, explanation: 'The DoD ensures all team members have a shared standard of quality and completeness.' },
    { id: 'soft_20', question: 'What is Root Cause Analysis (e.g. 5 Whys technique)?', options: ['An iterative interrogative technique used to explore the cause-and-effect relationships underlying a particular problem', 'A method to count binary tree nodes', 'A tool to measure network latency', 'A git commit squash command'], correctAnswer: 0, explanation: 'The 5 Whys technique digs beneath superficial symptoms to address the true root cause of a defect.' }
  ]
};

// Also support common alias categories mapped to their parent question sets
const SKILL_SYNONYMS = {
  // Python & Data
  'python': 'python',
  'py': 'python',
  'django': 'python',
  'flask': 'python',
  'fastapi': 'python',
  'pandas': 'python',
  'numpy': 'python',
  'ruby': 'python',

  // JavaScript, Web & Frontend
  'javascript': 'javascript',
  'js': 'javascript',
  'typescript': 'javascript',
  'ts': 'javascript',
  'node': 'javascript',
  'nodejs': 'javascript',
  'node.js': 'javascript',
  'express': 'javascript',
  'express.js': 'javascript',
  'html': 'javascript',
  'css': 'javascript',
  'php': 'javascript',
  'graphql': 'javascript',
  'rest api': 'javascript',
  'api': 'javascript',

  // React & UI Libraries
  'react': 'react',
  'reactjs': 'react',
  'react.js': 'react',
  'frontend': 'react',
  'redux': 'react',
  'next.js': 'react',
  'nextjs': 'react',
  'vue.js': 'react',
  'vue': 'react',
  'angular': 'react',
  'bootstrap': 'react',
  'tailwind css': 'react',
  'tailwind': 'react',

  // SQL & Databases
  'sql': 'sql',
  'mysql': 'sql',
  'postgresql': 'sql',
  'postgres': 'sql',
  'sqlite': 'sql',
  'database': 'sql',
  'mongodb': 'sql',
  'nosql': 'sql',
  'rdbms': 'sql',
  'redis': 'sql',
  'firebase': 'sql',
  'oracle': 'sql',

  // Machine Learning & AI
  'machine learning': 'machine_learning',
  'ml': 'machine_learning',
  'deep learning': 'machine_learning',
  'artificial intelligence': 'machine_learning',
  'ai': 'machine_learning',
  'data science': 'machine_learning',
  'nlp': 'machine_learning',
  'tensorflow': 'machine_learning',
  'pytorch': 'machine_learning',
  'data analysis': 'machine_learning',

  // Docker & Containers / Systems
  'docker': 'docker',
  'containerization': 'docker',
  'containers': 'docker',
  'kubernetes': 'docker',
  'k8s': 'docker',
  'git': 'docker',
  'github': 'docker',
  'linux': 'docker',
  'nginx': 'docker',
  'microservices': 'docker',

  // Java & Enterprise
  'java': 'java',
  'spring': 'java',
  'spring boot': 'java',
  'springboot': 'java',
  'hibernate': 'java',
  'maven': 'java',
  'jvm': 'java',
  'kotlin': 'java',
  'swift': 'java',

  // C++, C#, Systems & Algorithms
  'c++': 'cpp',
  'cpp': 'cpp',
  'c': 'cpp',
  'c#': 'cpp',
  'csharp': 'cpp',
  'go': 'cpp',
  'rust': 'cpp',
  'data structures': 'cpp',
  'algorithms': 'cpp',

  // Cloud & DevOps
  'aws': 'cloud_aws',
  'cloud': 'cloud_aws',
  'azure': 'cloud_aws',
  'gcp': 'cloud_aws',
  'google cloud': 'cloud_aws',
  'google cloud platform': 'cloud_aws',
  'devops': 'cloud_aws',
  'terraform': 'cloud_aws',
  'ci/cd': 'cloud_aws',
  'figma': 'cloud_aws',

  // Soft Skills & Engineering Practices
  'communication': 'soft_skills',
  'problem solving': 'soft_skills',
  'leadership': 'soft_skills',
  'agile': 'soft_skills',
  'scrum': 'soft_skills',
  'project management': 'soft_skills',
  'teamwork': 'soft_skills'
};

/**
 * Normalizes a skill string into a normalized lookup key
 */
const normalizeSkillKey = (skill) => {
  if (typeof skill !== 'string') return '';
  const raw = skill.toLowerCase().trim().replace(/[\s\-_.]+/g, ' ');
  return SKILL_SYNONYMS[raw] || SKILL_SYNONYMS[raw.replace(/\s+/g, '')] || 'python';
};

// Global index of all questions for fast lookup
const ALL_QUESTIONS_MAP = new Map();
Object.values(QUESTION_BANK).forEach((questions) => {
  questions.forEach((q) => {
    ALL_QUESTIONS_MAP.set(q.id, q);
  });
});

/**
 * Get raw question bank for a specific skill
 */
const getRawSkillQuestions = (skillName) => {
  const normKey = normalizeSkillKey(skillName);
  return QUESTION_BANK[normKey] || QUESTION_BANK.python;
};

/**
 * Generate ONE single assessment containing EXACTLY 20 questions based on student's complete real resume skills.
 * 
 * Rules:
 * - Exactly 20 questions.
 * - Questions distributed across the student's available resume skills.
 * - If student has fewer skills (e.g. only Python & SQL), distribute all 20 across those skills (10 each).
 * - If student has many skills, distribute 20 across available skills evenly.
 * - Does not leak correct answers or explanations.
 * - NEVER uses hardcoded dummy skills. If no resume skills found, returns 0 questions.
 * 
 * @param {Array<string>} detectedResumeSkills Array of skills extracted from student resume
 * @returns {Object} Sanitized 20-question assessment payload
 */
const generateAssessmentForResumeSkills = (detectedResumeSkills = []) => {
  const rawSkills = Array.isArray(detectedResumeSkills) ? detectedResumeSkills.filter(Boolean) : [];
  
  // Deduplicate and filter recognized skills
  const recognizedSkills = [];
  const seenKeys = new Set();

  for (const s of rawSkills) {
    const norm = normalizeSkillKey(s);
    if (!seenKeys.has(norm)) {
      seenKeys.add(norm);
      recognizedSkills.push({
        displayName: s,
        normKey: norm
      });
    }
  }

  // If student has no resume skills, return empty questions array (DO NOT inject fake skills)
  if (recognizedSkills.length === 0) {
    return {
      title: 'Skill Assessment',
      description: 'Please upload and analyze your resume first to take the skill assessment.',
      skills_tested: [],
      total_questions: 0,
      passing_score_percentage: PASSING_SCORE_PERCENTAGE,
      passing_score_required: 14,
      questions: []
    };
  }

  const totalQuestionsNeeded = TOTAL_ASSESSMENT_QUESTIONS; // EXACTLY 20
  const numSkills = recognizedSkills.length;
  const selectedQuestions = [];
  const seenQuestionIds = new Set();

  // Determine target allocation per skill
  const basePerSkill = Math.floor(totalQuestionsNeeded / numSkills);
  let remainder = totalQuestionsNeeded % numSkills;

  // First pass: collect proportional questions from each student resume skill
  recognizedSkills.forEach((skillObj, idx) => {
    const targetCount = basePerSkill + (idx < remainder ? 1 : 0);
    const pool = QUESTION_BANK[skillObj.normKey] || QUESTION_BANK.python;

    let collectedForSkill = 0;
    for (const q of pool) {
      if (!seenQuestionIds.has(q.id) && collectedForSkill < targetCount && selectedQuestions.length < totalQuestionsNeeded) {
        seenQuestionIds.add(q.id);
        selectedQuestions.push({
          id: q.id,
          question: q.question,
          options: q.options,
          skill: skillObj.displayName
        });
        collectedForSkill++;
      }
    }
  });

  // Second pass: if still under 20 questions (e.g. fewer skills like only 2 skills), fill from student's skills
  if (selectedQuestions.length < totalQuestionsNeeded) {
    for (const skillObj of recognizedSkills) {
      const pool = QUESTION_BANK[skillObj.normKey] || QUESTION_BANK.python;
      for (const q of pool) {
        if (!seenQuestionIds.has(q.id) && selectedQuestions.length < totalQuestionsNeeded) {
          seenQuestionIds.add(q.id);
          selectedQuestions.push({
            id: q.id,
            question: q.question,
            options: q.options,
            skill: skillObj.displayName
          });
        }
      }
    }
  }

  return {
    title: 'Skill Assessment',
    description: 'Your assessment is based on the skills identified from your uploaded resume.',
    skills_tested: recognizedSkills.map((s) => s.displayName),
    total_questions: selectedQuestions.length,
    passing_score_percentage: PASSING_SCORE_PERCENTAGE,
    passing_score_required: Math.ceil((PASSING_SCORE_PERCENTAGE / 100) * selectedQuestions.length), // 14 / 20
    questions: selectedQuestions
  };
};

/**
 * Evaluate submitted answers securely against the master question bank.
 * 
 * @param {Object} userAnswers Map of question ID to chosen option index e.g. { py_1: 2, py_2: 0 }
 * @param {Array<string>} specificQuestionIds Optional array of the 20 question IDs in this test
 * @returns {Object} Evaluation summary with score (correct count), total_questions (20), percentage, passed boolean (>= 70%)
 */
const evaluateAssessmentAnswers = (userAnswers = {}, specificQuestionIds = null) => {
  let questionsToEvaluate = [];

  if (Array.isArray(specificQuestionIds) && specificQuestionIds.length > 0) {
    questionsToEvaluate = specificQuestionIds
      .map((id) => ALL_QUESTIONS_MAP.get(id))
      .filter(Boolean);
  } else if (userAnswers && Object.keys(userAnswers).length > 0) {
    const submittedIds = Object.keys(userAnswers);
    questionsToEvaluate = submittedIds
      .map((id) => ALL_QUESTIONS_MAP.get(id))
      .filter(Boolean);
  }

  // Default fallback if empty
  if (questionsToEvaluate.length === 0) {
    questionsToEvaluate = QUESTION_BANK.python.slice(0, TOTAL_ASSESSMENT_QUESTIONS);
  }

  let correctCount = 0;
  const review = [];

  questionsToEvaluate.forEach((q) => {
    const selected = userAnswers[q.id] !== undefined && userAnswers[q.id] !== null
      ? Number(userAnswers[q.id])
      : null;
    const isCorrect = selected === q.correctAnswer;
    if (isCorrect) correctCount++;

    review.push({
      id: q.id,
      question: q.question,
      options: q.options,
      selectedAnswer: selected,
      correctAnswer: q.correctAnswer,
      isCorrect,
      explanation: q.explanation
    });
  });

  const totalQuestions = questionsToEvaluate.length;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = percentage >= PASSING_SCORE_PERCENTAGE; // 14 / 20 = 70%

  return {
    score: correctCount, // e.g. 15
    total_questions: totalQuestions, // 20
    correct_answers: correctCount,
    percentage, // e.g. 75
    passed, // true/false
    passing_score_percentage: PASSING_SCORE_PERCENTAGE, // 70
    passing_score_required: Math.ceil((PASSING_SCORE_PERCENTAGE / 100) * totalQuestions), // 14
    review
  };
};

/**
 * Get sanitized questions for a single skill (for backward compatibility)
 */
const getQuestionsForSkill = (skillName) => {
  const normKey = normalizeSkillKey(skillName);
  const pool = QUESTION_BANK[normKey] || QUESTION_BANK.python;
  return pool.slice(0, 5).map((q) => ({
    id: q.id,
    question: q.question,
    options: q.options,
    skill: skillName
  }));
};

/**
 * Backward compatibility evaluate function
 */
const evaluateAnswers = (skill, userAnswers = {}, specificQuestionIds = null) => {
  return evaluateAssessmentAnswers(userAnswers, specificQuestionIds);
};

module.exports = {
  QUESTION_BANK,
  PASSING_SCORE_PERCENTAGE,
  TOTAL_ASSESSMENT_QUESTIONS,
  normalizeSkillKey,
  generateAssessmentForResumeSkills,
  getQuestionsForSkill,
  evaluateAssessmentAnswers,
  evaluateAnswers
};
