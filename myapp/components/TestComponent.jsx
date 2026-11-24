import React, { Component } from "react";
class App extends React.Component {
    constructor() {
        super();
        this.state = {
            data:
                [
                    {
                        "name": "Tôm hùm bl"
                    },
                    {
                        "name": "Gà kho Chinsu"
                    },
                    {
                        "name": "Cá Chiên"
                    },
                    {
                        "name": "Thịt thời thế chiến"
                    }
                ]
        }
    }
    render() {
        return (
            <div>
                <SeaFoodName></SeaFoodName>
                <ul>
                    {this.state.data.map((item) => <List data={item} />)}
                </ul>
            </div>
        )
    }
}



class SeaFoodName extends React.Component {
    render() {
        return (
            <div>
                <h1><font color="orange">Tên món hải sản</font></h1>
            </div>
        );
    }
}

class List extends React.Component {
    render() {
        return (
            <ul>
                <li><font color="limegreen">{this.props.data.name}</font></li>
            </ul>
        )
    }
}

export default App;