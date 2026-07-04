import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './Components/Pages/Home.jsx'
import './index.css';
import Details from './Components/Details/Details';


function App() {
  return (
    <>
    <BrowserRouter>
    <Routes>
      <Route path='/' element={<Home/>} />
      <Route path='/details' element={<Details/>} />
    </Routes>
    </BrowserRouter>
    </>
  )
}

export default App