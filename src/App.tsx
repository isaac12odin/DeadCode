// src/App.tsx
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import Inicio from "./pages/Inicio/Inicio";
import Dashboard from "./pages/Dashboard/Dashboard";
import Programa from "./pages/Programa/Programa";
const router = createBrowserRouter([
  { path: "/", element: <Inicio /> },
  { path: "/Dashboard", element: <Dashboard /> },
  { path: "*", element: <Navigate to="/" replace /> },
  {path: "/Programa", element: <Programa /> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
