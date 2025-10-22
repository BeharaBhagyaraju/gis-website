import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const GadgetCard = ({ gadget, onDelete }) => {
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();

  return (
    <Card
      className="relative cursor-pointer transition hover:shadow-lg"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <CardContent className="p-4 flex flex-col items-center">
        <img
          src={gadget.imageUrl || "https://via.placeholder.com/150"}
          alt={gadget.name}
          className="w-24 h-24 object-cover rounded-md mb-3"
        />
        <p>{gadget.serialNumber || "N/A"}</p>
        <p>{gadget.name || "Unnamed Gadget"}</p>
      </CardContent>

      {hovered && (
        <div className="absolute inset-0 bg-black/60 flex justify-center items-center gap-3 rounded-md">
          <Button
            
            variant="secondary"
            onClick={() => navigate(`/gadgets/${gadget._id}`)}
          >
            View
          </Button>
          <Button variant="destructive" onClick={onDelete}>
            Delete
          </Button>
        </div>
      )}
    </Card>
  );
};

export default GadgetCard;
