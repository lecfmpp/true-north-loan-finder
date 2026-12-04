import { Navigate } from "react-router-dom";

// The Merchant Growth hand-off was removed. Old links land on the quiz.
// TODO: delete this file with its route and import in App.tsx.
const MerchantGrowthRedirect = () => <Navigate to="/loan-estimator" replace />;

export default MerchantGrowthRedirect;
