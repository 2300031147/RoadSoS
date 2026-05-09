import { useState } from 'react';
import HospitalDashboard from './pages/Dashboard';
import Login from './pages/Login';

function App() {
  const [token, setToken] = useState(localStorage.getItem('roadsos_hosp_token'));

  return (
    <div className="App">
      {!token ? (
        <Login setToken={setToken} />
      ) : (
        <HospitalDashboard setToken={setToken} />
      )}
    </div>
  );
}

export default App;
