import { useState, useEffect } from 'react'
import { createBrowserRouter, RouterProvider, } from "react-router";
import './App.css'
import Nav from './components/Nav'
import Home from './pages/home.jsx'
import Join from './pages/join.jsx'
import Login from './pages/login.jsx';
import Create from './pages/create.jsx';
import Practice from './pages/practice.jsx';
import Compete from './pages/compete.jsx';
import Faq from './pages/faq.jsx';
import Creation from './pages/creations.jsx';
import WorkSpace from './pages/workSpace.jsx';
import Quiz from './pages/quiz.jsx';
import QuizNav from './components/quiz/Nav.jsx';
import AppearanceContext from './context/AppearanceContext.jsx';

function App() {
  
  const router = createBrowserRouter([
    {
      path: "/",
      element: (<Home />),
    },
    {
      path: "/join",
      element: (<Join />),
    },
    {
      path: "/create",
      element: (<Create />),
    },
    {
      path: "/practice",
      element: (<Practice />),
    },
    {
      path: "/compete",
      element: (<Compete />),
    },
    {
      path: "/faq",
      element: (<Faq />),
    },
    {
      path: "/login",
      element: (<Login />),
    },
    {
      path: "/creation",
      element: (<Creation />),
    },
    {
      path: "/workspace",
      element: (<><Nav hide={true} /><WorkSpace /></>),
    },
    {
      path: "/quiz",
      element: (<><QuizNav /><Quiz /></>),
    }
  ]);

  return (
    <>
      <AppearanceContext>
        <RouterProvider router={router} />
      </AppearanceContext>
    </>
  )
}

export default App
