import React from "react";

const HelpSupport = () => {
  return (
    <div className="help-container" style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
      <h1>🆘 Help & Support</h1>
      <p>Welcome to MovieBox! Here’s how to use the website:</p>

      <h3>Getting Started</h3>
      <ul>
        <li>Create an account from the Signup page.</li>
        <li>Login to access movies and personalized recommendations.</li>
        <li>Use the Movies page to browse and search TMDB titles.</li>
      </ul>

      <h3>Recommendations</h3>
      <p>
        We use your profile, preferences, and certification data to predict a suitable
        age group for each movie. Warnings are shown when a movie might not fit your age.
      </p>

      <h3>Account</h3>
      <ul>
        <li>Visit Profile to view and edit your details.</li>
        <li>Use Forgot Password if you can’t access your account.</li>
      </ul>

      <h3>Support</h3>
      <p>If you need help, contact us at support@moviebox.example or open an issue.</p>
    </div>
  );
};

export default HelpSupport;


