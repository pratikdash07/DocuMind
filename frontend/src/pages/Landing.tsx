
import React from 'react';
import { ArrowRight, FileText, Brain, Zap, Shield, Github, Linkedin, Mail, Phone, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const Landing = () => {
  const features = [
    {
      icon: FileText,
      title: "Multi-Format Support",
      description: "Process JSON, PDF, and Email files (.eml, .msg) with intelligent format detection."
    },
    {
      icon: Brain,
      title: "AI-Powered Classification",
      description: "Advanced document classification and intent recognition using machine learning."
    },
    {
      icon: Zap,
      title: "Real-time Processing",
      description: "Lightning-fast document analysis with detailed extraction and routing."
    },
    {
      icon: Shield,
      title: "Anomaly Detection",
      description: "Identify suspicious patterns and flag potential issues automatically."
    }
  ];

  const techStack = [
    "React & TypeScript",
    "FastAPI Backend",
    "Machine Learning Pipeline",
    "Document Processing AI",
    "Intelligent Routing System"
  ];

  const handleContactClick = () => {
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileText className="h-8 w-8 text-indigo-600" />
              <span className="text-xl font-bold text-gray-900">Flowbit Multi-Agent Hub</span>
            </div>
            <div className="flex items-center space-x-6">
              <a href="#features" className="text-gray-600 hover:text-indigo-600 transition-colors">Features</a>
              <a href="#about" className="text-gray-600 hover:text-indigo-600 transition-colors">About</a>
              <a href="#contact" className="text-gray-600 hover:text-indigo-600 transition-colors">Contact</a>
              <Link to="/demo">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  Try Demo
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Intelligent Document
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
              {" "}Processing
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Transform your document workflow with AI-powered classification, extraction, and routing. 
            Process emails, PDFs, and JSON files with unprecedented accuracy and speed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/demo">
              <Button size="lg" className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-3">
                Try Live Demo
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="px-8 py-3" onClick={handleContactClick}>
              Get In Touch
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-white/50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Powerful Features</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Built with cutting-edge AI technology to handle complex document processing workflows
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow">
                <CardHeader className="text-center">
                  <feature.icon className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-center">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture Overview */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              A sophisticated pipeline that transforms raw documents into actionable insights
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <span className="bg-white text-blue-600 rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm font-bold">1</span>
                  Classification
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>AI analyzes document format and determines processing intent with high accuracy.</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-green-600 text-white">
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <span className="bg-white text-green-600 rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm font-bold">2</span>
                  Processing
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>Extract structured data, identify flags and anomalies using advanced ML models.</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-500 to-purple-600 text-white">
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <span className="bg-white text-purple-600 rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm font-bold">3</span>
                  Routing
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>Intelligent action routing based on content analysis and business rules.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-20 px-4 bg-white/50">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-8">Built with Modern Technology</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {techStack.map((tech, index) => (
              <span key={index} className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-full font-medium">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">About the Developer</h2>
            <p className="text-xl text-gray-600">
              Meet Pratik Dash - The Mind Behind This Innovation
            </p>
          </div>

          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">About Me</h3>
                  <p className="text-gray-600 mb-4">
                    I am Pratik Dash, a Computer Science undergraduate at KIIT University with a strong interest in AI and automation. 
                    My experience includes developing advanced object detection models at DRDO and building real-time, AI-powered solutions 
                    for healthcare and smart systems.
                  </p>
                  <p className="text-gray-600 mb-6">
                    I am passionate about harnessing new AI advancements to solve real-world challenges, especially in healthcare. 
                    Through this Flowbit multi-agent system, I aim to showcase how intelligent automation can streamline complex workflows. 
                    My long-term goal is to revolutionize India's healthcare landscape by integrating cutting-edge AI into core systems 
                    for greater accessibility and efficiency.
                  </p>
                  <div className="flex space-x-4">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2"
                      onClick={() => window.open('https://github.com/pratikdash07', '_blank')}
                    >
                      <Github className="h-4 w-4" />
                      GitHub
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2"
                      onClick={() => window.open('https://www.linkedin.com/in/pratikdash07', '_blank')}
                    >
                      <Linkedin className="h-4 w-4" />
                      LinkedIn
                    </Button>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-indigo-100 to-purple-100 p-6 rounded-xl">
                  <h4 className="font-semibold text-gray-900 mb-3">Key Achievements</h4>
                  <ul className="space-y-2 text-gray-700">
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                      Advanced object detection at DRDO
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                      Real-time AI healthcare solutions
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                      Multi-agent system architecture
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                      Healthcare AI innovation focus
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Get In Touch</h2>
            <p className="text-xl opacity-90">
              Ready to collaborate or discuss AI innovations? Let's connect!
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-4 text-white">Contact Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-blue-200" />
                    <a href="mailto:pratikdashing07@gmail.com" className="text-blue-100 hover:text-white transition-colors">
                      pratikdashing07@gmail.com
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-blue-200" />
                    <a href="tel:+919778915434" className="text-blue-100 hover:text-white transition-colors">
                      +91 9778915434
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-blue-200" />
                    <span className="text-blue-100">Pan India / Bhubaneswar</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-4 text-white">Connect With Me</h3>
                <div className="space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full bg-white/20 border-white/30 text-white hover:bg-white/30 gap-3"
                    onClick={() => window.open('https://github.com/pratikdash07', '_blank')}
                  >
                    <Github className="h-5 w-5" />
                    Follow on GitHub
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full bg-white/20 border-white/30 text-white hover:bg-white/30 gap-3"
                    onClick={() => window.open('https://www.linkedin.com/in/pratikdash07', '_blank')}
                  >
                    <Linkedin className="h-5 w-5" />
                    Connect on LinkedIn
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full bg-white/20 border-white/30 text-white hover:bg-white/30 gap-3"
                    onClick={() => window.open('mailto:pratikdashing07@gmail.com', '_blank')}
                  >
                    <Mail className="h-5 w-5" />
                    Send Message
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <Link to="/demo">
              <Button className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white border-white/30">
                <ArrowRight className="mr-2 h-5 w-5" />
                Try the Demo Now
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 px-4">
        <div className="container mx-auto max-w-6xl text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <FileText className="h-6 w-6" />
            <span className="text-lg font-semibold">Flowbit Multi-Agent Hub</span>
          </div>
          <p className="text-gray-400">
            © 2024 Flowbit Multi-Agent Hub. Built by Pratik Dash with React, TypeScript, and AI.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
