import { Link } from "react-router-dom";
import Button from "../ui/Button.jsx";

export default function AuthButton() {
  return (
    <Link to="/login">
      <Button className="px-6 py-2.5 text-sm">Log in</Button>
    </Link>
  );
}
