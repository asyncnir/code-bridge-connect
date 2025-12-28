import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight, Code2, FileUp, Shield, Zap } from 'lucide-react';

interface LandingPageProps {
  onJoinRoom: (roomCode: string) => void;
  isLoading: boolean;
}

export function LandingPage({ onJoinRoom, isLoading }: LandingPageProps) {
  const [roomCode, setRoomCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.trim()) {
      onJoinRoom(roomCode.trim());
    }
  };

  const features = [
    {
      icon: Zap,
      title: 'Instant Transfer',
      description: 'Messages and files appear in milliseconds',
    },
    {
      icon: Code2,
      title: 'Code Highlighting',
      description: 'Syntax highlighting for 20+ languages',
    },
    {
      icon: FileUp,
      title: 'File Sharing',
      description: 'Drag & drop files up to 50MB',
    },
    {
      icon: Shield,
      title: 'Ephemeral Data',
      description: 'All data deleted when room closes',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-4xl mx-auto text-center">
          {/* Floating gradient orbs */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full gradient-bg opacity-20 blur-3xl animate-float" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full gradient-bg opacity-15 blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          </div>

          <div className="relative z-10">
            {/* Logo */}
            <div className="mb-8 inline-flex items-center justify-center">
              <div className="relative">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl gradient-bg flex items-center justify-center shadow-lg shadow-primary/25">
                  <Code2 className="w-8 h-8 md:w-10 md:h-10 text-primary-foreground" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-success flex items-center justify-center">
                  <Zap className="w-3 h-3 text-success-foreground" />
                </div>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 tracking-tight">
              <span className="gradient-text">Code</span>
              <span className="text-foreground">Bridge</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Instantly transfer code, files, and text between devices.
              <br className="hidden md:block" />
              <span className="text-foreground font-medium">No login required.</span>
            </p>

            {/* Join Form */}
            <form onSubmit={handleSubmit} className="max-w-md mx-auto mb-12">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Input
                    type="text"
                    placeholder="Enter room name..."
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value)}
                    className="h-14 px-6 text-lg bg-card border-2 border-border focus:border-primary/50 rounded-xl shadow-sm"
                    disabled={isLoading}
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  disabled={!roomCode.trim() || isLoading}
                  className="h-14 px-8 text-lg font-semibold gradient-bg border-0 hover:opacity-90 transition-opacity rounded-xl shadow-lg shadow-primary/25"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  ) : (
                    <>
                      Join Room
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </>
                  )}
                </Button>
              </div>
            </form>

            {/* Features */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="p-4 md:p-6 rounded-xl bg-card/50 border border-border/50 backdrop-blur-sm hover:border-primary/20 transition-colors"
                >
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg gradient-bg/10 flex items-center justify-center mb-3 mx-auto">
                    <feature.icon className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm md:text-base mb-1">{feature.title}</h3>
                  <p className="text-xs md:text-sm text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="p-4 text-center text-sm text-muted-foreground border-t border-border/50">
        <p>
          Data is automatically deleted when all participants leave.
          <span className="hidden sm:inline"> • </span>
          <br className="sm:hidden" />
          No accounts, no tracking, no hassle.
        </p>
      </footer>
    </div>
  );
}
