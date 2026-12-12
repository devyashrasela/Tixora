import { Link } from "react-router-dom";
import Card from "../ui/Card.jsx";
import Button from "../ui/Button.jsx";

export default function HeroSection() {
  return (
    <Card className="rounded-[2rem] p-8 sm:p-14">
      <h1 className="max-w-2xl text-4xl font-extrabold leading-tight text-ink sm:text-5xl">
        Find a show, pick your seats, and get your tickets in a minute.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-mute">
        Log in to browse upcoming concerts, conferences, sports and theatre near
        you.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/login">
          <Button size="lg">Log in</Button>
        </Link>
        <Link to="/register">
          <Button size="lg" variant="secondary">
            Create an account
          </Button>
        </Link>
      </div>
    </Card>
  );
}
