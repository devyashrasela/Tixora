import { Link } from "react-router-dom";
import Button from "../ui/Button.jsx";

export default function AuthButton() {
  return (
    <Link to="/login">
      <Button size="sm">Log in</Button>
    </Link>
  );
}
