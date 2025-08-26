"use client";

import { useState } from "react";
import { AnimatedCakeProps } from "./types";

export default function AnimatedCake({ isVisible = false, className = "", onWishFinished }: AnimatedCakeProps & { onWishFinished?: () => void }) {
  const [candleBlown, setCandleBlown] = useState(false);
  const [showWish, setShowWish] = useState(false);
  const [wish, setWish] = useState("");
  const [wishCompleted, setWishCompleted] = useState(false);

  if (!isVisible) return null;

  const blowOutCandle = () => {
    setCandleBlown(true);
    setTimeout(() => {
      setShowWish(true);
    }, 1000);
  };

  const makeWish = async () => {
    if (wish.trim()) {
      const newWish = {
        text: wish.trim(),
        timestamp: new Date().toLocaleString(),
        id: Date.now()
      };
      
      try {
        // Send wish to backend server
        const response = await fetch('http://localhost:3001/api/wishes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newWish)
        });
        
        if (response.ok) {
          const result = await response.json();
          console.log('🎂 Wish saved to server:', result);
          
          // Show success message
          alert(`✨ Your wish "${wish.trim()}" has been recorded and sent to the birthday person! ✨`);
          
          setShowWish(false);
          setWish("");
          
          // Automatically start video after wish is made
          console.log('🎂 Wish made, starting video in 6 seconds...');
          setTimeout(() => {
            console.log('🎂 Calling onWishFinished callback...');
            if (onWishFinished) {
              onWishFinished();
            } else {
              console.error('🎂 onWishFinished callback is undefined!');
            }
          }, 6000); // Wait 6 seconds after wish is made
        } else {
          throw new Error('Failed to save wish');
        }
      } catch (error) {
        console.error('🎂 Error saving wish:', error);
        
        // Fallback to localStorage if server is not available
        const existingWishes = JSON.parse(localStorage.getItem('birthdayWishes') || '[]');
        existingWishes.push(newWish);
        localStorage.setItem('birthdayWishes', JSON.stringify(existingWishes));
        
        alert(`✨ Your wish "${wish.trim()}" has been recorded locally! ✨`);
        
        setShowWish(false);
        setWish("");
        
        // Automatically start video after wish is made
        setTimeout(() => {
          if (onWishFinished) {
            onWishFinished();
          }
        }, 6000);
      }
    }
  };



  const viewAllWishes = async () => {
    try {
      // Try to fetch wishes from server first
      const response = await fetch('http://localhost:3001/api/wishes');
      
      if (response.ok) {
        const wishes = await response.json();
        if (wishes.length === 0) {
          alert('No wishes have been made yet!');
        } else {
          const wishList = wishes.map((w: any) => `• ${w.text} (${w.timestamp})`).join('\n');
          alert(`🎂 Birthday Wishes from Server:\n\n${wishList}`);
        }
      } else {
        throw new Error('Failed to fetch wishes from server');
      }
    } catch (error) {
      console.error('🎂 Error fetching wishes from server:', error);
      
      // Fallback to localStorage
      const wishes = JSON.parse(localStorage.getItem('birthdayWishes') || '[]');
      if (wishes.length === 0) {
        alert('No wishes have been made yet! (Local storage)');
      } else {
        const wishList = wishes.map((w: any) => `• ${w.text} (${w.timestamp})`).join('\n');
        alert(`🎂 Birthday Wishes (Local):\n\n${wishList}`);
      }
    }
  };

  return (
    <div className={`absolute inset-0 pointer-events-auto z-20 flex items-center justify-center ${className}`}>
      {/* Cake Container */}
      <div className="cake">
        <div className="plate"></div>
        <div className="layer layer-bottom"></div>
        <div className="layer layer-middle"></div>
        <div className="layer layer-top"></div>
        <div className="icing"></div>
        <div className="drip drip1"></div>
        <div className="drip drip2"></div>
        <div className="drip drip3"></div>
        <div className="candle">
          {!candleBlown && <div className="flame"></div>}
        </div>
      </div>

      {/* Blow Out Candle Button */}
      {!candleBlown && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-30">
          <button
            onClick={blowOutCandle}
            className="group relative overflow-hidden bg-gradient-to-br from-blue-600 to-purple-700 text-white px-20 py-10 rounded-full text-xl font-bold transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/30 active:scale-95 border-2 border-blue-400/50"
          >
            <span className="relative z-10 flex items-center gap-3">
              <span className="text-2xl">🎂</span>
              <span>Blow Out Candle</span>
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
            {/* Animated background pattern */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.3)_0%,transparent_50%)]"></div>
              <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.2)_0%,transparent_50%)]"></div>
            </div>
          </button>
        </div>
      )}





      {/* Make a Wish Section */}
      {showWish && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fadeIn">
          {/* Small pink hearts in black background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 35 }, (_, i) => (
              <div
                key={i}
                className="absolute text-pink-300 animate-pulse hover:animate-bounce"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  fontSize: `${Math.random() * 8 + 6}px`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${2 + Math.random() * 2}s`,
                  opacity: 0.6 + Math.random() * 0.4,
                  transition: 'all 0.3s ease'
                }}
              >
                ♥
              </div>
            ))}
          </div>

                    <div className="relative w-[32rem] h-[32rem] mx-6 overflow-hidden">
            {/* Clean white card */}
            <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 w-full h-full">
              
              {/* Clean white header */}
              <div className="relative h-20 bg-white rounded-t-3xl border-b border-gray-100">
                {/* Floating small hearts */}
                <div className="absolute top-4 left-6 w-2 h-2 text-pink-300 animate-bounce" style={{animationDelay: '0s'}}>♥</div>
                <div className="absolute top-8 right-8 w-2 h-2 text-purple-300 animate-bounce" style={{animationDelay: '0.5s'}}>♥</div>
                <div className="absolute top-6 left-16 w-1.5 h-1.5 text-orange-300 animate-bounce" style={{animationDelay: '1s'}}>♥</div>
                <div className="absolute top-10 right-16 w-1.5 h-1.5 text-pink-300 animate-bounce" style={{animationDelay: '1.5s'}}>♥</div>
                <div className="absolute top-12 left-24 w-2 h-2 text-purple-300 animate-bounce" style={{animationDelay: '2s'}}>♥</div>
                <div className="absolute top-14 right-24 w-1.5 h-1.5 text-orange-300 animate-bounce" style={{animationDelay: '2.5s'}}>♥</div>
              </div>
              
                             
                {/* Main content area */}
              <div className="px-8 pt-6 pb-6 relative z-10">
                {/* Title */}
                                 <div className="text-center mb-6">
                   <h2 className="text-4xl font-bold text-gray-800 mb-3" style={{ fontFamily: 'Inter, Poppins, system-ui, sans-serif' }}>
                     Make a Birthday Wish
                   </h2>
                   <div className="w-16 h-0.5 bg-gradient-to-r from-pink-300 to-purple-300 mx-auto mb-4"></div>
                 </div>
                
                                {/* Wish input field */}
                <div className="mb-6 relative">
                  {/* Floating hearts behind text zone */}
                  <div className="absolute inset-0 pointer-events-none z-0">
                    <div className="absolute top-4 left-4 w-2 h-2 text-red-500 animate-bounce" style={{animationDelay: '0s'}}>♥</div>
                    <div className="absolute top-8 right-4 w-2 h-2 text-red-500 animate-bounce" style={{animationDelay: '0.5s'}}>♥</div>
                    <div className="absolute top-12 left-8 w-1.5 h-1.5 text-red-500 animate-bounce" style={{animationDelay: '1s'}}>♥</div>
                    <div className="absolute top-16 right-8 w-1.5 h-1.5 text-red-500 animate-bounce" style={{animationDelay: '1.5s'}}>♥</div>
                    <div className="absolute top-20 left-12 w-2 h-2 text-red-500 animate-bounce" style={{animationDelay: '0.3s'}}>♥</div>
                    <div className="absolute top-24 right-12 w-1.5 h-1.5 text-red-500 animate-bounce" style={{animationDelay: '0.8s'}}>♥</div>
                  </div>
                  
                  <textarea
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                     placeholder="Write your most magical birthday wish here..."
                    className="w-full h-40 p-6 bg-white border-2 border-gray-200 rounded-2xl resize-none text-gray-800 placeholder-gray-400 focus:outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-100 transition-all duration-300 text-lg leading-relaxed shadow-lg relative z-10 mx-8"
                    style={{ 
                      fontFamily: 'Inter, Poppins, system-ui, sans-serif'
                    }}
                    maxLength={400}
                    aria-label="Birthday wish input field"
                  />
                  

                </div>                 
                 {/* Birthday message */}
                 <div className="mt-4 text-center">
                   <br />
                   <span className="text-sm text-gray-600 leading-relaxed">Wishing you endless happiness, love, and success in everything you do. May your special day be as beautiful as you are! ♥️ ♥️ ♥️</span>
                   <br />
                   <br />
                   <br />
                   <br />
                 </div>
                 
                 {/* Send button */}
                <div className="flex justify-center">
                                     <button
                     onClick={makeWish}
                     disabled={!wish.trim()}
                     className="px-16 py-4 bg-black text-white font-bold text-xl rounded-full shadow-lg hover:bg-gray-800 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                     style={{ fontFamily: 'Inter, Poppins, system-ui, sans-serif' }}
                     aria-label="Send birthday wish"
                   >
                     Send Wish
                   </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* CSS Styles */}
      <style jsx>{`
        $vanilla: #f0e4d0;
        $chocolate: #553c13;

        body {
          background-color: #333;
        }

        @mixin foodColoring($color) {
          background-color: $color;
          box-shadow:
            0 2px 0px lighten($color, 5%),
            0 4px 0px darken($color, 8.2%),
            0 6px 0px darken($color, 8.4%),
            0 8px 0px darken($color, 8.6%),
            0 10px 0px darken($color, 8.8%),
            0 12px 0px darken($color, 9%),
            0 14px 0px darken($color, 9.2%),
            0 16px 0px darken($color, 9.4%),
            0 18px 0px darken($color, 9.6%),
            0 20px 0px darken($color, 9.8%),
            0 22px 0px darken($color, 10%),
            0 24px 0px darken($color, 10.2%),
            0 26px 0px darken($color, 10.4%),
            0 28px 0px darken($color, 10.6%),
            0 30px 0px darken($color, 10.8%);
        }

        .cake {
          position: absolute;
          width: 250px;
          height: 200px;
          top: 50%;
          left: 50%;
          margin-top: -70px;
          margin-left: -125px;
        }

        .plate {
          width: 270px;
          height: 110px;
          position: absolute;
          bottom: -10px;
          left: -10px;
          background-color: #ccc;
          border-radius: 50%;
          box-shadow:
            0 2px 0 darken(#ccc, 10%),
            0 4px 0 darken(#ccc, 10%),
            0 5px 40px rgba(black, 0.5);
        }

        .cake > * {
          position: absolute;
        }

        .layer {
          position: absolute;
          display: block;
          width: 250px;
          height: 100px;
          border-radius: 50%;
          background-color: #553c13;
          box-shadow:
            0 2px 0px #5a4220,
            0 4px 0px #4d3510,
            0 6px 0px #4c340f,
            0 8px 0px #4b330e,
            0 10px 0px #4a320d,
            0 12px 0px #49310c,
            0 14px 0px #48300b,
            0 16px 0px #472f0a,
            0 18px 0px #462e09,
            0 20px 0px #452d08,
            0 22px 0px #442c07,
            0 24px 0px #432b06,
            0 26px 0px #422a05,
            0 28px 0px #412904,
            0 30px 0px #402803;
        }

        .layer-top { top: 0px; }
        .layer-middle { top: 33px; }
        .layer-bottom { top: 66px; }

        .icing {
          top: 2px;
          left: 5px;
          background-color: #f0e4d0;
          width: 240px;
          height: 90px;
          border-radius: 50%;
        }

        .icing:before {
          content: "";
          position: absolute;
          top: 4px;
          right: 5px;
          bottom: 6px;
          left: 5px;
          background-color: #f3e7d3;
          box-shadow:
            0 0 4px #f5e9d5,
            0 0 4px #f5e9d5,
            0 0 4px #f5e9d5;
          border-radius: 50%;
          z-index: 1;
        }

        .drip {
          display: block;
          width: 50px;
          height: 60px;
          border-bottom-left-radius: 25px;
          border-bottom-right-radius: 25px;
          background-color: #f0e4d0;
        }

        .drip1 {
          top: 53px;
          left: 5px;
          transform: skewY(15deg);
          height: 48px;
          width: 40px;
        }

        .drip2 {
          top: 69px;
          left: 181px;
          transform: skewY(-15deg);
        }

        .drip3 {
          top: 54px;
          left: 90px;
          width: 80px;
          border-bottom-left-radius: 40px;
          border-bottom-right-radius: 40px;
        }

        .candle {
          background-color: #7B020B;
          width: 16px;
          height: 50px;
          border-radius: 8px / 4px;
          top: -20px;
          left: 50%;
          margin-left: -8px;
          z-index: 10;
        }

        .candle:before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 16px;
          height: 8px;
          border-radius: 50%;
          background-color: #8a0a0c;
        }

        .flame {
          position: absolute;
          background-color: orange;
          width: 15px;
          height: 35px;
          border-radius: 10px 10px 10px 10px / 25px 25px 10px 10px;
          top: -34px;
          left: 50%;
          margin-left: -7.5px;
          z-index: 10;
          box-shadow:
            0 0 10px rgba(255, 165, 0, 0.5),
            0 0 20px rgba(255, 165, 0, 0.5),
            0 0 60px rgba(255, 165, 0, 0.5),
            0 0 80px rgba(255, 165, 0, 0.5);
          transform-origin: 50% 90%;
          animation: flicker 1s ease-in-out alternate infinite;
        }

        @keyframes flicker {
          0% {
            transform: skewX(5deg);
            box-shadow: 
              0 0 10px rgba(255, 165, 0, 0.2),
              0 0 20px rgba(255, 165, 0, 0.2),
              0 0 60px rgba(255, 165, 0, 0.2),
              0 0 80px rgba(255, 165, 0, 0.2);
          }
          25% {
            transform: skewX(-5deg);
            box-shadow:
              0 0 10px rgba(255, 165, 0, 0.5),
              0 0 20px rgba(255, 165, 0, 0.5),
              0 0 60px rgba(255, 165, 0, 0.5),
              0 0 80px rgba(255, 165, 0, 0.5);
          }
          50% {
            transform: skewX(10deg);
            box-shadow:
              0 0 10px rgba(255, 165, 0, 0.3),
              0 0 20px rgba(255, 165, 0, 0.3),
              0 0 60px rgba(255, 165, 0, 0.3),
              0 0 80px rgba(255, 165, 0, 0.3);
          }
          75% {
            transform: skewX(-10deg);
            box-shadow:
              0 0 10px rgba(255, 165, 0, 0.4),
              0 0 20px rgba(255, 165, 0, 0.4),
              0 0 60px rgba(255, 165, 0, 0.4),
              0 0 80px rgba(255, 165, 0, 0.4);
          }
          100% {
            transform: skewX(5deg);
            box-shadow:
              0 0 10px rgba(255, 165, 0, 0.5),
              0 0 20px rgba(255, 165, 0, 0.5),
              0 0 60px rgba(255, 165, 0, 0.5),
              0 0 80px rgba(255, 165, 0, 0.5);
          }
        }

        @keyframes fadeIn {
          0% {
            opacity: 0;
            transform: scale(0.9) translateY(20px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes fadeInUp {
          0% {
            opacity: 0;
            transform: translateY(30px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          33% {
            transform: translateY(-10px) rotate(5deg);
          }
          66% {
            transform: translateY(-5px) rotate(-3deg);
          }
        }

        @keyframes sparkle-up {
          0% {
            opacity: 0;
            transform: translateY(0px) scale(0);
          }
          50% {
            opacity: 1;
            transform: translateY(-20px) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-40px) scale(0);
          }
        }

        @keyframes scaleIn {
          0% {
            opacity: 0;
            transform: scale(0.8);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes fadeInUp {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Custom animation classes */
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out;
        }

        .animate-scaleIn {
          animation: scaleIn 0.5s ease-out;
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.8s ease-out;
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animate-sparkle-up {
          animation: sparkle-up 1.5s ease-out infinite;
        }
      `}</style>
    </div>
  );
}

