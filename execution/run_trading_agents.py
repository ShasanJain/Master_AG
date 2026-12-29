import os
os.environ["OPENBLAS_NUM_THREADS"] = "1"

import sys
import json
import argparse
from datetime import datetime

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# Add the local tradingagents app directory to python path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(BASE_DIR, "apps", "tradingagents"))
sys.path.append(BASE_DIR)

try:
    from tradingagents.default_config import DEFAULT_CONFIG
    from tradingagents.graph.trading_graph import TradingAgentsGraph
    from langchain_core.callbacks import StdOutCallbackHandler
except ImportError as e:
    print(f"Error importing tradingagents: {e}")
    sys.exit(1)

def run_simulation(ticker: str, provider: str, rounds: int, date_str: str, model: str = None, analysts: str = "market,social,news,fundamentals"):
    print(f"[Brain Quant] Initializing simulation graph...")
    print(f"[Brain Quant] Target Asset: {ticker} | Provider: {provider} | Max Rounds: {rounds}")
    
    # Configure the DEFAULT_CONFIG mapping
    config = DEFAULT_CONFIG.copy()
    config["llm_provider"] = provider
    config["max_debate_rounds"] = rounds
    
    if model:
        config["deep_think_llm"] = model
        config["quick_think_llm"] = model
        print(f"[Brain Quant] Overriding config LLM models to use: {model}")
        
    # Fallback to avoid missing API key errors on FRED if not set
    if not os.getenv("FRED_API_KEY"):
        config["macro_data"] = None
        print("[Brain Quant] WARNING: FRED_API_KEY is not set. Disabling FRED macro data tools.")

    try:
        # Initialize graph
        analysts_list = [a.strip().lower() for a in analysts.split(",") if a.strip()]
        print(f"[Brain Quant] Running with active analysts: {analysts_list}")
        ta = TradingAgentsGraph(
            selected_analysts=tuple(analysts_list),
            debug=True,
            config=config,
            callbacks=[StdOutCallbackHandler()]
        )
        
        # Propagate the graph
        print(f"[Brain Quant] Propagating swarm graph for {ticker} on date {date_str}...")
        state, decision = ta.propagate(ticker, date_str)
        
        # Output decision to a temporary file for the dashboard API to read
        result = {
            "success": True,
            "action": decision if isinstance(decision, str) else "HOLD",
            "confidence": "80%" if decision in ("BUY", "SELL") else "50%",
            "details": state.get("final_trade_decision", "Consensus reached.")
        }
        
        output_file = "./scratch/trading_agents_output.json"
        with open(output_file, "w", encoding="utf-8") as f:
            json.dump(result, f, indent=2)
            
        print(f"[Brain Quant] Swarm Decision: {result['action']} with {result['confidence']} confidence.")
        print(f"[Brain Quant] Output saved to {output_file}")
        
    except Exception as e:
        print(f"[Brain Quant] Error executing simulation: {e}")
        # Write error output
        error_result = {
            "success": False,
            "error": str(e)
        }
        with open("./scratch/trading_agents_output.json", "w", encoding="utf-8") as f:
            json.dump(error_result, f, indent=2)
        sys.exit(1)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run Trading Agents Multi-Agent Swarm Backtest")
    parser.add_argument("--ticker", type=str, default="AAPL", help="Stock ticker to simulate.")
    parser.add_argument("--provider", type=str, default="ollama", help="LLM Provider to use.")
    parser.add_argument("--model", type=str, default=None, help="Specific LLM model to run.")
    parser.add_argument("--rounds", type=int, default=2, help="Number of debate rounds.")
    parser.add_argument("--date", type=str, default=datetime.today().strftime('%Y-%m-%d'), help="Historical execution date.")
    parser.add_argument("--analysts", type=str, default="market,social,news,fundamentals", help="Comma-separated list of active analysts.")
    
    args = parser.parse_args()
    run_simulation(args.ticker, args.provider, args.rounds, args.date, args.model, args.analysts)
