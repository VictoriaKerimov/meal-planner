import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { BottomNav } from './components/ui';
import Home from './screens/Home';
import Scan from './screens/Scan';
import Pantry from './screens/Pantry';
import WentBad from './screens/WentBad';
import Recipes from './screens/Recipes';
import Money from './screens/Money';
import Months from './screens/Months';
import Shop from './screens/Shop';
import PlanMeals from './screens/PlanMeals';
import Calendar from './screens/Calendar';
import AlmostDone from './screens/AlmostDone';
import RecipeEdit from './screens/RecipeEdit';
import RecipeView from './screens/RecipeView';
import RecipeExport from './screens/RecipeExport';
import ImportRecipe from './screens/ImportRecipe';
import LibraryCollection from './screens/LibraryCollection';
import Settings from './screens/Settings';
import Prep from './screens/Prep';
import PrepList from './screens/PrepList';

// Screens that hide the bottom bar (recipe screens and the trip planning steps).
const NO_NAV = [/^\/recipe\//, /^\/scan/, /^\/plan/, /^\/prep/];

function Shell() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const showNav = !NO_NAV.some((re) => re.test(pathname));
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/scan" element={<Scan />} />
        <Route path="/pantry" element={<Pantry />} />
        <Route path="/went-bad" element={<WentBad />} />
        <Route path="/recipes" element={<Recipes />} />
        <Route path="/money" element={<Money />} />
        <Route path="/money/months" element={<Months />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/plan" element={<PlanMeals />} />
        <Route path="/plan/calendar" element={<Calendar />} />
        <Route path="/plan/review" element={<AlmostDone />} />
        <Route path="/recipe/new" element={<RecipeEdit />} />
        <Route path="/recipe/import" element={<ImportRecipe />} />
        <Route path="/recipe/library/:id" element={<LibraryCollection />} />
        <Route path="/recipe/:id" element={<RecipeView />} />
        <Route path="/recipe/:id/edit" element={<RecipeEdit />} />
        <Route path="/recipe/:id/export" element={<RecipeExport />} />
        <Route path="/prep" element={<Prep />} />
        <Route path="/prep/list" element={<PrepList />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Home />} />
      </Routes>
      {showNav ? <BottomNav /> : null}
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  );
}
