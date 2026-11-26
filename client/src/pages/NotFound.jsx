import React from "react";
import Container from "../components/Container";
import Button from "../components/ui/Button";

// Shown for any address that does not exist (route path="*" in App.jsx);
const NotFound = () => {
  return (
    <Container>
      <h1>Page not found</h1>
      <p>Sorry, this page does not exist.</p>
      <Button to="/">Go to products</Button>
    </Container>
  );
};

export default NotFound;
