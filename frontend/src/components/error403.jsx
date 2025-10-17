import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

const Error403 = () => {
  const eyefRef = useRef(null);
  const rootRef = useRef(document.documentElement);

  useEffect(() => {
    const handleMouseMove = (evt) => {
      const x = evt.clientX / window.innerWidth;
      const y = evt.clientY / window.innerHeight;

      rootRef.current.style.setProperty("--mouse-x", x);
      rootRef.current.style.setProperty("--mouse-y", y);

      if (eyefRef.current) {
        const cx = 115 + 30 * x;
        const cy = 50 + 30 * y;
        eyefRef.current.setAttribute("cx", cx);
        eyefRef.current.setAttribute("cy", cy);
      }
    };

    const handleTouchMove = (evt) => {
      const x = evt.touches[0].clientX / window.innerWidth;
      const y = evt.touches[0].clientY / window.innerHeight;

      rootRef.current.style.setProperty("--mouse-x", x);
      rootRef.current.style.setProperty("--mouse-y", y);

      if (eyefRef.current) {
        const cx = 115 + 30 * x;
        const cy = 50 + 30 * y;
        eyefRef.current.setAttribute("cx", cx);
        eyefRef.current.setAttribute("cy", cy);
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("touchmove", handleTouchMove);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center bg-[#1b1b1b] text-white font-bungee p-4">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 260 118.9"
        className="w-full max-w-[500px] sm:max-w-[600px] md:max-w-[700px] lg:max-w-[900px]"
        role="img"
      >
        <defs>
          <clipPath id="white-clip">
            <circle cx="130" cy="65" r="20" fill="#cacaca" />
          </clipPath>
        </defs>

        {/* Alarm Path */}
        <path
          className="animate-[alarmOn_0.5s_infinite]"
          fill="#e62326"
          d="M120.9 19.6V9.1c0-5 4.1-9.1 9.1-9.1h0c5 0 9.1 4.1 9.1 9.1v10.6"
        />

        {/* 403 Text */}
        <text
          x="50%"
          y="106"
          textAnchor="middle"
          fill="#2b2b2b"
          fontSize="120"
          fontFamily="Bungee, cursive"
        >
          403
        </text>
        <text
          x="50%"
          y="105.5"
          textAnchor="middle"
          fill="black"
          fontSize="120"
          fontFamily="Bungee, cursive"
        >
          403
        </text>

        {/* Robot */}
        <g id="robot">
          <g id="eye-wrap" className="overflow-hidden">
            <circle cx="130" cy="65" r="20" fill="#cacaca" />
            <circle
              ref={eyefRef}
              className="stroke-[#2aa7cc] stroke-[2px]"
              clipPath="url(#white-clip)"
              fill="#000"
              cx="130"
              cy="65"
              r="11"
            />
            <ellipse fill="#2b2b2b" cx="130" cy="40" rx="18" ry="12" />
          </g>

          <circle className="fill-[#444]" cx="105" cy="32" r="2.5" />
          <use xlinkHref="#tornillo" x="50"></use>
          <use xlinkHref="#tornillo" x="50" y="60"></use>
          <use xlinkHref="#tornillo" y="60"></use>
        </g>
      </svg>

      <h1 className="text-2xl sm:text-3xl md:text-4xl mt-6 text-center">
        You are not allowed to enter here
      </h1>
      <h2 className="text-lg sm:text-xl md:text-2xl mt-2 text-center">
        Go{" "}
        <Button variant="link" asChild>
          <a
            href="https://www.youtube.com/watch?v=JccW-mLdNe0"
            target="_blank"
            rel="noopener noreferrer"
          >
            Home!
          </a>
        </Button>
      </h2>

      <style>
        {`
          @import url("https://fonts.googleapis.com/css?family=Bungee");

          @keyframes alarmOn {
            to { fill: darkred; }
          }
        `}
      </style>
    </div>
  );
};

export default Error403;
