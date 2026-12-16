// import { useState, useCallback, useEffect, useRef, useMemo } from 'react'

// const expensiveCalculation = (num: number) => {
//   console.log("Calculating...");
//   for (let i = 0; i < 1000000000; i++) {
//     num += 1;
//   }
//   return num;
// };


// function App() {
//   const [users, setUsers] = useState([{ name: 'jaydeep', age: 21 }, { name: 'raj', age: 21 }, { name: "john", age: 22 }]);
//   const [length, setLength] = useState(8)
//   const [numberAllowed, setNumberAllowed] = useState(false)
//   const [charAllowed, setCharAllowed] = useState(false)
//   const [password, setPassword] = useState("");
//   const [search, setSearch] = useState("");


//   // useRef hook
//   const passwordRef = useRef<HTMLInputElement>(null)
//   const passwordGenerator = useCallback(() => {
//     let pass = ""
//     let str = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
//     if (numberAllowed) str += "0123456789"
//     if (charAllowed) str += "!@#$%^&*-_+=[]{}~`"
//     for (let i = 1; i <= length; i++) {
//       const char = Math.floor(Math.random() * str.length)
//       pass += str.charAt(char)
//     }

//     setPassword(pass)

//   }, [length, numberAllowed, charAllowed])

//   const copyPasswordToClipboard = useCallback(() => {
//     passwordRef.current?.select();
//     passwordRef.current?.setSelectionRange(0, 999);
//     window.navigator.clipboard.writeText(password)
//   }, [password])


//   useEffect(() => {
//     passwordGenerator();
//   }, [length, numberAllowed, charAllowed, passwordGenerator]);



//   const findProduct = useMemo(() => {
//     // setUsers([...users, {name:search, age:22}]);
//     const user = users.filter((user) => user.name === search)
//     console.log("use memo", user)
//     return user;
//   }, [search]);

//   const [count, setCount] = useState(0);
//   const [todos, setTodos] = useState<string[]>([]);
//   const calculation = useMemo(() => expensiveCalculation(count), [count]);

//   const increment = () => {
//     setCount((c) => c + 1);
//   };
//   const addTodo = () => {
//     setTodos((t) => [...t, "New Todo"]);
//   };





// return (
//   <>
//     <div>

//       <div className='w-full min-h-screen flex items-center justify-center bg-slate-900 p-4'>
//         <div className="w-full max-w-4xl mx-auto shadow-2xl rounded-3xl p-12 my-8 bg-white/5 backdrop-blur-xl border border-white/10 text-orange-500">
//           <h1 className='text-4xl font-extrabold text-white text-center mb-10 tracking-tight'>
//             Password <span className="text-orange-500">Generator</span>
//           </h1>

//           <div className="flex shadow-inner rounded-2xl overflow-hidden mb-8 bg-slate-800">
//             <input
//               type="text"
//               value={password}
//               className="outline-none w-full py-5 px-8 bg-transparent text-2xl font-mono text-orange-400 placeholder-slate-500"
//               placeholder="Password"
//               readOnly
//               ref={passwordRef}
//             />
//             <button
//               onClick={copyPasswordToClipboard}
//               className='outline-none bg-orange-600 hover:bg-orange-700 text-white px-8 py-2 shrink-0 transition-all active:bg-orange-800 font-bold text-xl'
//             >
//               Copy
//             </button>
//           </div>

//           <div className='flex flex-col gap-y-10 text-lg'>
//             <div className='flex flex-col gap-4'>
//               <div className="flex justify-between items-center text-white font-medium">
//                 <label>Length: <span className="text-orange-500">{length}</span></label>
//               </div>
//               <input
//                 type="range"
//                 min={8}
//                 max={100}
//                 value={length}
//                 className='cursor-pointer accent-orange-500 w-full h-3 bg-slate-700 rounded-lg appearance-none'
//                 onChange={(e) => { setLength(Number(e.target.value)) }}
//               />
//             </div>

//             <div className='flex items-center justify-between gap-x-6'>
//               <div 
//                 className='flex items-center gap-x-3 bg-slate-800/50 p-5 rounded-2xl flex-1 cursor-pointer transition-colors hover:bg-slate-800' 
//                 onClick={() => setNumberAllowed((prev) => !prev)}
//               >
//                 <input
//                   type="checkbox"
//                   checked={numberAllowed}
//                   id="numberInput"
//                   className="w-5 h-5 accent-orange-500 cursor-pointer"
//                   readOnly // Controlled by parent div
//                 />
//                 <label htmlFor="numberInput" className="text-white cursor-pointer select-none text-xl">Numbers</label>
//               </div>

//               <div 
//                 className='flex items-center gap-x-3 bg-slate-800/50 p-5 rounded-2xl flex-1 cursor-pointer transition-colors hover:bg-slate-800' 
//                 onClick={() => setCharAllowed((prev) => !prev)}
//               >
//                 <input
//                   type="checkbox"
//                   checked={charAllowed}
//                   id="characterInput"
//                   className="w-5 h-5 accent-orange-500 cursor-pointer"
//                   readOnly // Controlled by parent div
//                 />
//                 <label htmlFor="characterInput" className="text-white cursor-pointer select-none text-xl">Characters</label>
//               </div>
//             </div>
//           </div>

//           <div className="mt-10 pt-8 border-t border-white/5">
//             <button
//               onClick={passwordGenerator}
//               className="w-full py-5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl transition-all active:scale-[0.98] border border-white/10 text-xl"
//             >
//               Regenerate Password
//             </button>
//           </div>
//         </div>
//       </div>
//       <div className="w-full max-w-4xl mx-auto mt-10 p-12 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl text-white">
//         <h2 className="text-3xl font-bold mb-6">Search Users</h2>
//         <input
//           type="search"
//           placeholder="Type name to search (e.g. jaydeep, raj, john)"
//           className="outline-none w-full py-4 px-6 bg-slate-800 rounded-2xl text-xl font-mono text-orange-400 placeholder-slate-500 border border-white/10 focus:border-orange-500 transition-all mb-6"
//           onChange={(e) => setSearch(e.target.value)}
//         />
        
//         <div className="space-y-4">
//           {search && findProduct.length > 0 ? (
//             findProduct.map((user, index) => (
//               <div key={index} className="flex justify-between items-center bg-slate-800/50 p-4 rounded-xl border border-white/5">
//                 <span className="text-xl font-semibold">{user.name}</span>
//                 <span className="text-orange-500">Age: {user.age}</span>
//               </div>
//             ))
//           ) : search ? (
//             <p className="text-slate-500 text-center py-4">No users found matching "{search}"</p>
//           ) : (
//             <p className="text-slate-500 text-center py-4">Start typing to search users...</p>
//           )}
//         </div>
//       </div>


//     </div>

//     <div>
//       <div>
//         <h2>My Todos</h2>
//         {todos.map((todo, index) => {
//           return <p key={index}>{todo}</p>;
//         })}
//         <button onClick={addTodo}>Add Todo</button>
//       </div>
//       <hr />
//       <div>
//         Count: {count}
//         <button onClick={increment}>+</button>
//         <h2>Expensive Calculation</h2>
//         {calculation}
//         <p>Note: This example executes the expensive function only when you click on the Increment button, and not when you add a todo.</p>
//       </div>
//     </div>
//   </>
// )
// }

// export default App
import { useState, useMemo, useEffect } from 'react';

function App() {
  const [count, setCount] = useState(0);
  const [todos, setTodos] = useState([]);
  const calculation = useMemo(() => expensiveCalculation(count), [count]);

  const increment = () => {
    setCount((c) => c + 1);
  };
  const addTodo = () => {
    setTodos((t) => [...t, "New Todo"]);
  };

  return (
    <div>
      <div>
        <h2>My Todos</h2>
        {todos.map((todo, index) => {
          return <p key={index}>{todo}</p>;
        })}
        <button onClick={addTodo}>Add Todo</button>
      </div>
      <hr />
      <div>
        Count: {count}
        <button onClick={increment}>+</button>
        <h2>Expensive Calculation</h2>
        {calculation}
      </div>
    </div>
  );
};

const expensiveCalculation = (num) => {
  console.log("Calculating...");
  
  for (let i = 0; i < 1000000000; i++) {
    num += 1;
  }
  return num;
};

export default App;